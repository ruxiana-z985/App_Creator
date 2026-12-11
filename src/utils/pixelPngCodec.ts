/**
 * Pure TypeScript Lossless Nearest-Neighbour PNG Encoder & Decoder.
 *
 * Works identically in browser (offline PWA, zero external dependencies)
 * and Node/Vitest for deterministic export validation (width, height,
 * byte_size, and exact RGBA pixel assertions).
 */

import type { PixelGrid } from '../models/pixelGridModel';

const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

// Precompute CRC32 table per ISO 3309 / PNG specification
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  const MOD = 65521;
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

function writeU32BE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = (val >>> 24) & 0xff;
  buf[offset + 1] = (val >>> 16) & 0xff;
  buf[offset + 2] = (val >>> 8) & 0xff;
  buf[offset + 3] = val & 0xff;
}

function readU32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) | (buf[offset + 1] << 16) | (buf[offset + 2] << 8) | buf[offset + 3]) >>> 0
  );
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  writeU32BE(out, 0, data.length);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  writeU32BE(out, 8 + data.length, crc);
  return out;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff];
}

function zlibStore(rawScanlines: Uint8Array): Uint8Array {
  const MAX_BLOCK = 65535;
  const numBlocks = Math.max(1, Math.ceil(rawScanlines.length / MAX_BLOCK));
  const outLen = 2 + rawScanlines.length + numBlocks * 5 + 4;
  const out = new Uint8Array(outLen);

  // Zlib header CMF=0x78 FLG=0x01 (no preset dict, FCHECK verified divisible by 31)
  out[0] = 0x78;
  out[1] = 0x01;

  let pos = 2;
  let offset = 0;
  for (let blockIdx = 0; blockIdx < numBlocks; blockIdx++) {
    const remaining = rawScanlines.length - offset;
    const len = Math.min(MAX_BLOCK, remaining);
    const isFinal = blockIdx === numBlocks - 1 ? 1 : 0;
    const nlen = len ^ 0xffff;

    out[pos++] = isFinal;
    out[pos++] = len & 0xff;
    out[pos++] = (len >>> 8) & 0xff;
    out[pos++] = nlen & 0xff;
    out[pos++] = (nlen >>> 8) & 0xff;

    if (len > 0) {
      out.set(rawScanlines.subarray(offset, offset + len), pos);
      pos += len;
      offset += len;
    }
  }

  writeU32BE(out, pos, adler32(rawScanlines));
  return out;
}

function zlibInflateStored(compressed: Uint8Array): Uint8Array {
  if (compressed.length < 6) {
    throw new Error('Compressed zlib stream too short');
  }
  // Verify stored DEFLATE stream (bytes after 2-byte header)
  let pos = 2;
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (pos < compressed.length - 4) {
    const header = compressed[pos++];
    const bfinal = header & 0x01;
    const btype = (header >>> 1) & 0x03;
    if (btype !== 0) {
      throw new Error(`Unsupported DEFLATE compression block type ${btype} in pure TS decoder`);
    }
    const len = compressed[pos] | (compressed[pos + 1] << 8);
    const nlen = compressed[pos + 2] | (compressed[pos + 3] << 8);
    pos += 4;
    if ((len ^ 0xffff) !== nlen) {
      throw new Error('Corrupt DEFLATE stored block length check');
    }
    const slice = compressed.subarray(pos, pos + len);
    chunks.push(slice);
    total += len;
    pos += len;
    if (bfinal === 1) break;
  }

  const out = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    out.set(chunk, cursor);
    cursor += chunk.length;
  }
  return out;
}

/**
 * Encodes a square pixel grid into lossless nearest-neighbour PNG bytes.
 * Uses 8-bit indexed palette + tRNS transparency whenever unique colours <= 255
 * (keeping 128x128 PNG ~16.6 KB), or falls back to 32-bit RGBA cleanly.
 */
export function encodePixelGridToPngBytes(grid: PixelGrid, targetSizePx: number): Uint8Array {
  if (!Number.isInteger(targetSizePx) || targetSizePx <= 0 || targetSizePx > 1024) {
    throw new Error(`Invalid target PNG size: ${targetSizePx}`);
  }
  const sourceSize = grid.length || 16;

  // Build unique colour palette (index 0 reserved for transparent)
  const paletteMap = new Map<string, number>();
  const paletteRgb: Array<[number, number, number]> = [[0, 0, 0]];
  for (let r = 0; r < sourceSize; r++) {
    for (let c = 0; c < sourceSize; c++) {
      const cell = (grid[r]?.[c] ?? '').trim().toUpperCase();
      if (cell && !paletteMap.has(cell)) {
        paletteMap.set(cell, paletteRgb.length);
        paletteRgb.push(hexToRgbTuple(cell));
      }
    }
  }

  const useIndexed = paletteRgb.length <= 256;

  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, targetSizePx);
  writeU32BE(ihdr, 4, targetSizePx);
  ihdr[8] = 8; // bit depth
  ihdr[9] = useIndexed ? 3 : 6; // color type: 3=indexed, 6=RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const chunks: Uint8Array[] = [PNG_SIGNATURE, makeChunk('IHDR', ihdr)];

  if (useIndexed) {
    const plte = new Uint8Array(paletteRgb.length * 3);
    const trns = new Uint8Array(paletteRgb.length);
    for (let i = 0; i < paletteRgb.length; i++) {
      plte[i * 3] = paletteRgb[i][0];
      plte[i * 3 + 1] = paletteRgb[i][1];
      plte[i * 3 + 2] = paletteRgb[i][2];
      trns[i] = i === 0 ? 0 : 255;
    }
    chunks.push(makeChunk('PLTE', plte));
    chunks.push(makeChunk('tRNS', trns));

    const rowStride = 1 + targetSizePx;
    const raw = new Uint8Array(rowStride * targetSizePx);
    for (let y = 0; y < targetSizePx; y++) {
      const srcRow = Math.min(sourceSize - 1, Math.floor((y * sourceSize) / targetSizePx));
      const rowOffset = y * rowStride;
      raw[rowOffset] = 0; // filter None
      for (let x = 0; x < targetSizePx; x++) {
        const srcCol = Math.min(sourceSize - 1, Math.floor((x * sourceSize) / targetSizePx));
        const cell = (grid[srcRow]?.[srcCol] ?? '').trim().toUpperCase();
        raw[rowOffset + 1 + x] = cell ? (paletteMap.get(cell) ?? 0) : 0;
      }
    }
    chunks.push(makeChunk('IDAT', zlibStore(raw)));
  } else {
    const rowStride = 1 + targetSizePx * 4;
    const raw = new Uint8Array(rowStride * targetSizePx);
    for (let y = 0; y < targetSizePx; y++) {
      const srcRow = Math.min(sourceSize - 1, Math.floor((y * sourceSize) / targetSizePx));
      const rowOffset = y * rowStride;
      raw[rowOffset] = 0;
      for (let x = 0; x < targetSizePx; x++) {
        const srcCol = Math.min(sourceSize - 1, Math.floor((x * sourceSize) / targetSizePx));
        const cell = (grid[srcRow]?.[srcCol] ?? '').trim().toUpperCase();
        const pxOffset = rowOffset + 1 + x * 4;
        if (cell) {
          const [r, g, b] = hexToRgbTuple(cell);
          raw[pxOffset] = r;
          raw[pxOffset + 1] = g;
          raw[pxOffset + 2] = b;
          raw[pxOffset + 3] = 255;
        }
      }
    }
    chunks.push(makeChunk('IDAT', zlibStore(raw)));
  }

  chunks.push(makeChunk('IEND', new Uint8Array(0)));

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const combined = new Uint8Array(totalLen);
  let cursor = 0;
  for (const chunk of chunks) {
    combined.set(chunk, cursor);
    cursor += chunk.length;
  }
  return combined;
}

export interface DecodedPng {
  width: number;
  height: number;
  colorType: number;
  rgba: Uint8Array; // width * height * 4 bytes
}

export function decodePngBytes(pngBytes: Uint8Array): DecodedPng {
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (pngBytes[i] !== PNG_SIGNATURE[i]) {
      throw new Error('Invalid PNG signature');
    }
  }

  let offset = PNG_SIGNATURE.length;
  let width = 0;
  let height = 0;
  let colorType = 0;
  let plte: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idatParts: Uint8Array[] = [];

  while (offset + 8 <= pngBytes.length) {
    const len = readU32BE(pngBytes, offset);
    const type = String.fromCharCode(
      pngBytes[offset + 4],
      pngBytes[offset + 5],
      pngBytes[offset + 6],
      pngBytes[offset + 7]
    );
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    const expectedCrc = readU32BE(pngBytes, dataEnd);
    const actualCrc = crc32(pngBytes.subarray(offset + 4, dataEnd));
    if (expectedCrc !== actualCrc) {
      throw new Error(`CRC mismatch in chunk ${type}`);
    }

    const data = pngBytes.subarray(dataStart, dataEnd);
    if (type === 'IHDR') {
      width = readU32BE(data, 0);
      height = readU32BE(data, 4);
      colorType = data[9];
    } else if (type === 'PLTE') {
      plte = data;
    } else if (type === 'tRNS') {
      trns = data;
    } else if (type === 'IDAT') {
      idatParts.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  const totalIdat = idatParts.reduce((sum, p) => sum + p.length, 0);
  const idat = new Uint8Array(totalIdat);
  let pCursor = 0;
  for (const part of idatParts) {
    idat.set(part, pCursor);
    pCursor += part.length;
  }

  const raw = zlibInflateStored(idat);
  const rgba = new Uint8Array(width * height * 4);

  if (colorType === 3) {
    if (!plte) throw new Error('Missing PLTE chunk for indexed PNG');
    const rowStride = 1 + width;
    for (let y = 0; y < height; y++) {
      const rowOffset = y * rowStride;
      for (let x = 0; x < width; x++) {
        const idx = raw[rowOffset + 1 + x];
        const outOffset = (y * width + x) * 4;
        rgba[outOffset] = plte[idx * 3] ?? 0;
        rgba[outOffset + 1] = plte[idx * 3 + 1] ?? 0;
        rgba[outOffset + 2] = plte[idx * 3 + 2] ?? 0;
        rgba[outOffset + 3] = trns && idx < trns.length ? trns[idx] : 255;
      }
    }
  } else if (colorType === 6) {
    const rowStride = 1 + width * 4;
    for (let y = 0; y < height; y++) {
      const rowOffset = y * rowStride;
      rgba.set(raw.subarray(rowOffset + 1, rowOffset + 1 + width * 4), y * width * 4);
    }
  } else {
    throw new Error(`Unsupported PNG colorType ${colorType}`);
  }

  return { width, height, colorType, rgba };
}

export function pngBytesToDataUrl(pngBytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < pngBytes.length; i++) {
    binary += String.fromCharCode(pngBytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(pngBytes).toString('base64');
  return `data:image/png;base64,${base64}`;
}

export function dataUrlToPngBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  if (typeof atob === 'function') {
    const binary = atob(base64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  return new Uint8Array(Buffer.from(base64, 'base64'));
}
