import { describe, expect, it } from 'vitest';
import { MAX_ASSET_BYTE_SIZE, createEmptyGrid } from '../../models/pixelGridModel';
import { buildProjectAssetRecord } from '../../storage/sessionStore';
import { exportPixelGridPng } from '../pixelExport';
import { decodePngBytes, encodePixelGridToPngBytes } from '../pixelPngCodec';

describe('Pixel PNG Export Codec & Asset Contract (Stage 7)', () => {
  it('TC-PIS-09: exports valid 128x128 crisp nearest-neighbour PNG and decodes exact pixels', () => {
    const grid = createEmptyGrid();
    // Paint top-left (0,0) indigo (#3730A3) and (1,2) emerald (#047857)
    grid[0][0] = '#3730A3';
    grid[1][2] = '#047857';

    const exported = exportPixelGridPng(grid, 128);
    expect(exported.width).toBe(128);
    expect(exported.height).toBe(128);
    expect(exported.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(exported.byteSize).toBeLessThanOrEqual(MAX_ASSET_BYTE_SIZE);

    // Decode PNG bytes and verify IHDR + nearest-neighbor 8x8 blocks
    const decoded = decodePngBytes(exported.bytes);
    expect(decoded.width).toBe(128);
    expect(decoded.height).toBe(128);

    // Top-left 8x8 block (src 0,0 -> #3730A3 = rgb(55, 48, 163))
    for (const [px, py] of [
      [0, 0],
      [7, 7],
    ]) {
      const idx = (py * 128 + px) * 4;
      expect(Array.from(decoded.rgba.subarray(idx, idx + 4))).toEqual([55, 48, 163, 255]);
    }

    // Source cell (row 1, col 2) -> pixels x=[16..23], y=[8..15] -> #047857 = rgb(4, 120, 87)
    const greenIdx = (10 * 128 + 18) * 4;
    expect(Array.from(decoded.rgba.subarray(greenIdx, greenIdx + 4))).toEqual([4, 120, 87, 255]);

    // Unpainted cell (15,15) -> transparent alpha 0
    const blankIdx = (124 * 128 + 124) * 4;
    expect(decoded.rgba[blankIdx + 3]).toBe(0);
  });

  it('builds valid 9-field proposed project_asset record and enforces max byte_size ceiling', () => {
    const grid = createEmptyGrid();
    grid[4][4] = '#0F766E';
    grid[4][5] = '#0F766E';

    const record = buildProjectAssetRecord({
      sessionId: 'SES-ADDIS-DEMO-SEAT-01',
      learnerId: 'LRN-ADDIS-DEMO-SEAT-01',
      projectId: 'P02',
      grid,
      exportedSizes: [128],
      saved: true,
    });

    expect(record.project_id).toBe('P02');
    expect(record.asset_id).toBe('AST-SES-ADDIS-DEMO-SEAT-01');
    expect(record.format).toBe('image/png');
    expect(record.width).toBe(128);
    expect(record.height).toBe(128);
    expect(record.created_in).toBe('pixel_icon_studio');
    expect(record.saved).toBe(true);
    expect(record.byte_size).toBeGreaterThan(100);
    expect(record.byte_size).toBeLessThanOrEqual(MAX_ASSET_BYTE_SIZE);
    expect(record.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('falls back cleanly to RGBA PNG encoding when all 256 pixels use unique colours', () => {
    const fullUniqueGrid = createEmptyGrid();
    let n = 0;
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const hex = `#${n.toString(16).padStart(2, '0')}4080`.toUpperCase();
        fullUniqueGrid[r][c] = hex;
        n++;
      }
    }
    const bytes = encodePixelGridToPngBytes(fullUniqueGrid, 32);
    const decoded = decodePngBytes(bytes);
    expect(decoded.width).toBe(32);
    expect(decoded.height).toBe(32);
    expect(decoded.colorType).toBe(6);
    // Pixel (0,0) -> rgb(0, 0x40, 0x80)
    expect(Array.from(decoded.rgba.subarray(0, 4))).toEqual([0, 64, 128, 255]);
  });
});
