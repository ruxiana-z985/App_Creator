import { describe, expect, it } from 'vitest';
import {
  MAX_HISTORY_STEPS,
  applyBatchStroke,
  countPaintedPixels,
  createEditorState,
  createEmptyGrid,
  erasePixel,
  loadStarterGrid,
  paintPixel,
  parseGridJson,
  redoGrid,
  resetGrid,
  serializeGridJson,
  undoGrid,
} from '../pixelGridModel';

describe('PixelGridModel (Pure TypeScript Model — Stage 7)', () => {
  it('TC-PIS-01: paints a single pixel cleanly and ignores out-of-bounds coordinates', () => {
    const initial = createEditorState();
    const s1 = paintPixel(initial, 2, 5, '#3730a3');

    expect(s1.grid[2][5]).toBe('#3730A3');
    expect(countPaintedPixels(s1.grid)).toBe(1);
    expect(s1.undoStack).toHaveLength(1);
    expect(s1.redoStack).toHaveLength(0);
    expect(s1.dirty).toBe(true);

    // Out-of-bounds edit is a safe no-op returning same reference
    expect(paintPixel(s1, -1, 0, '#0F172A')).toBe(s1);
    expect(paintPixel(s1, 16, 16, '#0F172A')).toBe(s1);
  });

  it('TC-PIS-02 & TC-PIS-03: paints many pixels in one stroke and erases pixels cleanly', () => {
    const initial = createEditorState();
    const stroked = applyBatchStroke(
      initial,
      [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: 1, col: 1 },
      ],
      '#0F766E'
    );
    expect(countPaintedPixels(stroked.grid)).toBe(4);
    expect(stroked.undoStack).toHaveLength(1);

    const erased = erasePixel(stroked, 0, 1);
    expect(erased.grid[0][1]).toBe('');
    expect(countPaintedPixels(erased.grid)).toBe(3);

    // Erasing an already-empty cell is a no-op
    expect(erasePixel(erased, 10, 10)).toBe(erased);
  });

  it('TC-PIS-04: enforces bounded undo/redo stack limits and clears redo on new edit', () => {
    let state = createEditorState();
    // 45 edits (> MAX_HISTORY_STEPS = 40)
    for (let i = 0; i < 45; i++) {
      const r = Math.floor(i / 16);
      const c = i % 16;
      state = paintPixel(state, r, c, '#1D4ED8');
    }
    expect(countPaintedPixels(state.grid)).toBe(45);
    expect(state.undoStack).toHaveLength(MAX_HISTORY_STEPS);

    // Undo once then redo once
    const afterUndo = undoGrid(state);
    expect(countPaintedPixels(afterUndo.grid)).toBe(44);
    expect(afterUndo.redoStack).toHaveLength(1);

    const afterRedo = redoGrid(afterUndo);
    expect(countPaintedPixels(afterRedo.grid)).toBe(45);
    expect(afterRedo.redoStack).toHaveLength(0);

    // Editing after undo clears redoStack
    const branched = paintPixel(afterUndo, 15, 15, '#B45309');
    expect(branched.redoStack).toHaveLength(0);

    // Undoing empty stack and redoing empty stack are no-ops
    const empty = createEditorState();
    expect(undoGrid(empty)).toBe(empty);
    expect(redoGrid(empty)).toBe(empty);
  });

  it('TC-PIS-05: reset clears all pixels with undo recovery and loadStarter works', () => {
    const starter = createEmptyGrid();
    starter[4][4] = '#6D28D9';
    starter[4][5] = '#6D28D9';

    const loaded = loadStarterGrid(createEditorState(), starter);
    expect(countPaintedPixels(loaded.grid)).toBe(2);

    const cleared = resetGrid(loaded);
    expect(countPaintedPixels(cleared.grid)).toBe(0);
    expect(countPaintedPixels(undoGrid(cleared).grid)).toBe(2);
  });

  it('serializes and parses 16x16 grid JSON safely while rejecting corrupt payloads', () => {
    const grid = createEmptyGrid();
    grid[3][7] = '#0369A1';
    const roundTripped = parseGridJson(serializeGridJson(grid));
    expect(roundTripped).not.toBeNull();
    expect(roundTripped?.[3][7]).toBe('#0369A1');

    expect(parseGridJson('{"bad":true}')).toBeNull();
    expect(parseGridJson(JSON.stringify([['#ZZZZZZ']]))).toBeNull();
  });
});
