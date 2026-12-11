import type { PixelGrid } from '../models/pixelGridModel';
import { countPaintedPixels as countPixelsFromModel } from '../models/pixelGridModel';
import { encodePixelGridToPngBytes, pngBytesToDataUrl } from './pixelPngCodec';

export type ExportIconSizePx = 128 | 96 | 512;

export function countPaintedPixels(grid: PixelGrid): number {
  return countPixelsFromModel(grid);
}

/**
 * Generates crisp nearest-neighbour PNG bytes using pure TS codec (for 128x128 & 96x96)
 * so output byte_size stays deterministic (~16.6 KB / ~9.4 KB) and decodes identically
 * offline across browsers and tests.
 */
export function exportPixelGridPng(
  grid: PixelGrid,
  targetSizePx: ExportIconSizePx = 128
): { bytes: Uint8Array; dataUrl: string; byteSize: number; width: number; height: number } {
  const bytes = encodePixelGridToPngBytes(grid, targetSizePx);
  const dataUrl = pngBytesToDataUrl(bytes);
  return {
    bytes,
    dataUrl,
    byteSize: bytes.length,
    width: targetSizePx,
    height: targetSizePx,
  };
}

export function renderPixelGridToDataUrl(grid: PixelGrid, targetSizePx: ExportIconSizePx = 128): string {
  return exportPixelGridPng(grid, targetSizePx).dataUrl;
}

export function triggerLocalFileDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function triggerTextFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
