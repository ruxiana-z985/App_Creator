/**
 * Pure TypeScript Pixel-Grid Model (Model-View Separation — Stage 7).
 *
 * Zero React/DOM dependencies so all painting, erasing, bounded undo/redo,
 * reset, and starter-sketch operations are deterministically unit-testable.
 *
 * Grid size (16x16) is PROPOSED and marked UNVALIDATED pending student testing
 * on school hardware (04_PIXEL_ICON_STUDIO/interaction-spec.md).
 */

export const GRID_SIZE = 16 as const;
export const MAX_HISTORY_STEPS = 40 as const;
export const MINIMUM_PAINTED_PIXELS = 4 as const;
export const MAX_ASSET_BYTE_SIZE = 65_536 as const; // 64 KB ceiling for PNG + grid JSON

export type PixelGrid = string[][];

export interface PixelPoint {
  row: number;
  col: number;
}

export interface PixelEditorState {
  grid: PixelGrid;
  undoStack: PixelGrid[];
  redoStack: PixelGrid[];
  dirty: boolean;
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function normalizePixelHex(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '') return '';
  if (!HEX_COLOR_RE.test(trimmed)) {
    throw new Error(`Invalid hex colour value: "${value}"`);
  }
  return trimmed.toUpperCase();
}

export function createEmptyGrid(size: number = GRID_SIZE): PixelGrid {
  return Array.from({ length: size }, () => Array<string>(size).fill(''));
}

export function cloneGrid(grid: PixelGrid): PixelGrid {
  return grid.map((row) => [...row]);
}

export function gridsEqual(a: PixelGrid, b: PixelGrid): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    const rowA = a[r];
    const rowB = b[r];
    if (!rowA || !rowB || rowA.length !== rowB.length) return false;
    for (let c = 0; c < rowA.length; c++) {
      if ((rowA[c] ?? '') !== (rowB[c] ?? '')) return false;
    }
  }
  return true;
}

export function countPaintedPixels(grid: PixelGrid): number {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      if (row[c] && row[c] !== '') count++;
    }
  }
  return count;
}

export function createEditorState(initialGrid?: PixelGrid): PixelEditorState {
  return {
    grid: initialGrid ? cloneGrid(initialGrid) : createEmptyGrid(),
    undoStack: [],
    redoStack: [],
    dirty: false,
  };
}

function pushSnapshot(stack: PixelGrid[], snapshot: PixelGrid): PixelGrid[] {
  const next = [...stack, cloneGrid(snapshot)];
  return next.length > MAX_HISTORY_STEPS ? next.slice(next.length - MAX_HISTORY_STEPS) : next;
}

export function isValidCoordinate(row: number, col: number, size: number = GRID_SIZE): boolean {
  return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row < size && col >= 0 && col < size;
}

export function applyCellEdit(
  state: PixelEditorState,
  row: number,
  col: number,
  rawHex: string,
  options?: { pushUndo?: boolean }
): PixelEditorState {
  if (!isValidCoordinate(row, col, state.grid.length)) return state;
  const nextHex = normalizePixelHex(rawHex);
  const current = state.grid[row]?.[col] ?? '';
  if (current === nextHex) return state;

  const shouldPushUndo = options?.pushUndo ?? true;
  const nextGrid = cloneGrid(state.grid);
  nextGrid[row][col] = nextHex;

  return {
    grid: nextGrid,
    undoStack: shouldPushUndo ? pushSnapshot(state.undoStack, state.grid) : state.undoStack,
    redoStack: shouldPushUndo ? [] : state.redoStack,
    dirty: true,
  };
}

export function paintPixel(
  state: PixelEditorState,
  row: number,
  col: number,
  hex: string,
  options?: { pushUndo?: boolean }
): PixelEditorState {
  const normalized = normalizePixelHex(hex);
  if (normalized === '') {
    throw new Error('paintPixel requires a non-empty hex colour; use erasePixel to clear a cell.');
  }
  return applyCellEdit(state, row, col, normalized, options);
}

export function erasePixel(
  state: PixelEditorState,
  row: number,
  col: number,
  options?: { pushUndo?: boolean }
): PixelEditorState {
  return applyCellEdit(state, row, col, '', options);
}

export function applyBatchStroke(
  state: PixelEditorState,
  points: PixelPoint[],
  rawHex: string
): PixelEditorState {
  if (points.length === 0) return state;
  const nextHex = normalizePixelHex(rawHex);
  const nextGrid = cloneGrid(state.grid);
  let changed = false;

  for (const pt of points) {
    if (!isValidCoordinate(pt.row, pt.col, nextGrid.length)) continue;
    if ((nextGrid[pt.row]?.[pt.col] ?? '') !== nextHex) {
      nextGrid[pt.row][pt.col] = nextHex;
      changed = true;
    }
  }

  if (!changed) return state;

  return {
    grid: nextGrid,
    undoStack: pushSnapshot(state.undoStack, state.grid),
    redoStack: [],
    dirty: true,
  };
}

export function undoGrid(state: PixelEditorState): PixelEditorState {
  if (state.undoStack.length === 0) return state;
  const previous = state.undoStack[state.undoStack.length - 1];
  return {
    grid: cloneGrid(previous),
    undoStack: state.undoStack.slice(0, -1),
    redoStack: pushSnapshot(state.redoStack, state.grid),
    dirty: true,
  };
}

export function redoGrid(state: PixelEditorState): PixelEditorState {
  if (state.redoStack.length === 0) return state;
  const next = state.redoStack[state.redoStack.length - 1];
  return {
    grid: cloneGrid(next),
    undoStack: pushSnapshot(state.undoStack, state.grid),
    redoStack: state.redoStack.slice(0, -1),
    dirty: true,
  };
}

export function resetGrid(state: PixelEditorState): PixelEditorState {
  if (countPaintedPixels(state.grid) === 0) return state;
  return {
    grid: createEmptyGrid(state.grid.length),
    undoStack: pushSnapshot(state.undoStack, state.grid),
    redoStack: [],
    dirty: true,
  };
}

export function loadStarterGrid(state: PixelEditorState, starterGrid: PixelGrid): PixelEditorState {
  if (gridsEqual(state.grid, starterGrid)) return state;
  return {
    grid: cloneGrid(starterGrid),
    undoStack: pushSnapshot(state.undoStack, state.grid),
    redoStack: [],
    dirty: true,
  };
}

export function serializeGridJson(grid: PixelGrid): string {
  return JSON.stringify(grid);
}

export function parseGridJson(rawJson: string): PixelGrid | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed) || parsed.length !== GRID_SIZE) return null;
    const normalized: PixelGrid = [];
    for (const row of parsed) {
      if (!Array.isArray(row) || row.length !== GRID_SIZE) return null;
      const cleanRow: string[] = [];
      for (const cell of row) {
        if (typeof cell !== 'string') return null;
        if (cell !== '' && !HEX_COLOR_RE.test(cell.trim())) return null;
        cleanRow.push(cell === '' ? '' : cell.trim().toUpperCase());
      }
      normalized.push(cleanRow);
    }
    return normalized;
  } catch {
    return null;
  }
}

export function utf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return Buffer.byteLength(text, 'utf8');
}
