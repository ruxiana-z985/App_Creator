import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eraser,
  Grid,
  Paintbrush,
  Redo2,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { projectThemes, type ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import {
  GRID_SIZE,
  countPaintedPixels,
  erasePixel,
  loadStarterGrid,
  paintPixel,
  redoGrid,
  resetGrid,
  undoGrid,
  type PixelEditorState,
  type PixelGrid,
} from '../../models/pixelGridModel';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Tooltip } from './Tooltip';

const CANVAS_SIZE_PX = 384;
const CELL_PX = CANVAS_SIZE_PX / GRID_SIZE;

export type PixelToolMode = 'paint' | 'erase';

export type PixelEditReason = 'paint' | 'erase' | 'undo' | 'redo' | 'reset' | 'starter';

export interface PixelIconCanvasProps {
  projectId: ProjectId;
  editorState: PixelEditorState;
  onEditorStateChange: (nextState: PixelEditorState, reason: PixelEditReason) => void;
  starterSketch: PixelGrid;
  disabled?: boolean;
}

export function drawPixelGridToCanvas(
  ctx: CanvasRenderingContext2D,
  grid: PixelGrid,
  options: {
    showGuideGrid: boolean;
    cursor: { row: number; col: number } | null;
    canvasFocused: boolean;
  }
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, CANVAS_SIZE_PX, CANVAS_SIZE_PX);

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const hex = grid[row]?.[col] ?? '';
      const x = col * CELL_PX;
      const y = row * CELL_PX;

      if (hex) {
        ctx.fillStyle = hex;
      } else {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#FFFFFF' : '#F1F5F9';
      }
      ctx.fillRect(x, y, CELL_PX, CELL_PX);

      if (options.showGuideGrid) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_PX - 1, CELL_PX - 1);
      }
    }
  }

  if (options.cursor && options.canvasFocused) {
    const cx = options.cursor.col * CELL_PX;
    const cy = options.cursor.row * CELL_PX;
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx + 1.5, cy + 1.5, CELL_PX - 3, CELL_PX - 3);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 3.5, cy + 3.5, CELL_PX - 7, CELL_PX - 7);
  }
}

export const PixelIconCanvas: React.FC<PixelIconCanvasProps> = ({
  projectId,
  editorState,
  onEditorStateChange,
  starterSketch,
  disabled = false,
}) => {
  const { language, t } = usePreferences();
  const theme = projectThemes[projectId];

  const [selectedColor, setSelectedColor] = useState<string>(theme.studioPalette[1].hex);
  const activeColor = theme.studioPalette.some((s) => s.hex === selectedColor)
    ? selectedColor
    : theme.studioPalette[1].hex;
  const [tool, setTool] = useState<PixelToolMode>('paint');
  const [showGuideGrid, setShowGuideGrid] = useState<boolean>(true);
  const [resetDialogOpen, setResetDialogOpen] = useState<boolean>(false);
  const [cursor, setCursor] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [canvasFocused, setCanvasFocused] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPointerDownRef = useRef<boolean>(false);
  const lastPaintedCellRef = useRef<string | null>(null);

  // Thin Canvas 2D View Rendering synced directly from pure PixelEditorState
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawPixelGridToCanvas(ctx, editorState.grid, {
          showGuideGrid,
          cursor,
          canvasFocused,
        });
      }
    }

    const preview = previewCanvasRef.current;
    if (preview) {
      const pCtx = preview.getContext('2d');
      if (pCtx) {
        pCtx.imageSmoothingEnabled = false;
        pCtx.clearRect(0, 0, 48, 48);
        const pCell = 48 / GRID_SIZE;
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const hex = editorState.grid[r]?.[c] ?? '';
            if (hex) {
              pCtx.fillStyle = hex;
              pCtx.fillRect(c * pCell, r * pCell, pCell, pCell);
            }
          }
        }
      }
    }
  }, [editorState.grid, showGuideGrid, cursor, canvasFocused]);

  const mapClientPointToCell = useCallback(
    (clientX: number, clientY: number): { row: number; col: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const relX = Math.max(0, Math.min(rect.width - 0.01, clientX - rect.left));
      const relY = Math.max(0, Math.min(rect.height - 0.01, clientY - rect.top));
      const col = Math.min(GRID_SIZE - 1, Math.max(0, Math.floor((relX / rect.width) * GRID_SIZE)));
      const row = Math.min(GRID_SIZE - 1, Math.max(0, Math.floor((relY / rect.height) * GRID_SIZE)));
      return { row, col };
    },
    []
  );

  const mutateCell = useCallback(
    (row: number, col: number, pushUndo: boolean) => {
      if (disabled) return;
      const next =
        tool === 'erase'
          ? erasePixel(editorState, row, col, { pushUndo })
          : paintPixel(editorState, row, col, activeColor, { pushUndo });
      if (next !== editorState) {
        onEditorStateChange(next, tool);
      }
    },
    [activeColor, disabled, editorState, onEditorStateChange, tool]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.currentTarget.focus();
    const cell = mapClientPointToCell(e.clientX, e.clientY);
    if (!cell) return;
    isPointerDownRef.current = true;
    lastPaintedCellRef.current = `${cell.row}:${cell.col}`;
    setCursor(cell);
    mutateCell(cell.row, cell.col, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || !isPointerDownRef.current) return;
    const cell = mapClientPointToCell(e.clientX, e.clientY);
    if (!cell) return;
    const key = `${cell.row}:${cell.col}`;
    if (lastPaintedCellRef.current === key) return;
    lastPaintedCellRef.current = key;
    setCursor(cell);
    mutateCell(cell.row, cell.col, false);
  };

  const endPointerStroke = () => {
    isPointerDownRef.current = false;
    lastPaintedCellRef.current = null;
  };

  const handleUndo = useCallback(() => {
    if (disabled || editorState.undoStack.length === 0) return;
    const next = undoGrid(editorState);
    if (next !== editorState) onEditorStateChange(next, 'undo');
  }, [disabled, editorState, onEditorStateChange]);

  const handleRedo = useCallback(() => {
    if (disabled || editorState.redoStack.length === 0) return;
    const next = redoGrid(editorState);
    if (next !== editorState) onEditorStateChange(next, 'redo');
  }, [disabled, editorState, onEditorStateChange]);

  const handleConfirmReset = () => {
    setResetDialogOpen(false);
    if (disabled) return;
    const next = resetGrid(editorState);
    if (next !== editorState) onEditorStateChange(next, 'reset');
  };

  const handleLoadStarter = () => {
    if (disabled) return;
    const next = loadStarterGrid(editorState, starterSketch);
    if (next !== editorState) onEditorStateChange(next, 'starter');
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const isModifier = e.ctrlKey || e.metaKey;
    if (isModifier && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
      return;
    }
    if (isModifier && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((prev) => ({ row: Math.max(0, prev.row - 1), col: prev.col }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((prev) => ({ row: Math.min(GRID_SIZE - 1, prev.row + 1), col: prev.col }));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setCursor((prev) => ({ row: prev.row, col: Math.max(0, prev.col - 1) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setCursor((prev) => ({ row: prev.row, col: Math.min(GRID_SIZE - 1, prev.col + 1) }));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setCursor((prev) => ({ row: prev.row, col: 0 }));
    } else if (e.key === 'End') {
      e.preventDefault();
      setCursor((prev) => ({ row: prev.row, col: GRID_SIZE - 1 }));
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      mutateCell(cursor.row, cursor.col, true);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      const next = erasePixel(editorState, cursor.row, cursor.col, { pushUndo: true });
      if (next !== editorState) onEditorStateChange(next, 'erase');
    }
  };

  const paintedCount = countPaintedPixels(editorState.grid);
  const currentCellValue = editorState.grid[cursor.row]?.[cursor.col] ?? '';

  return (
    <>
      <div
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start"
        onPointerUp={endPointerStroke}
        onPointerCancel={endPointerStroke}
      >
        {/* Left: HTML5 16x16 Interactive Canvas */}
        <div className="rounded-[14px] border border-[#CBD5E1] bg-white p-4 sm:p-6 space-y-3">
          <div className="mx-auto w-full max-w-[448px] aspect-square rounded-[10px] border-2 border-[#334155] bg-white overflow-hidden">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE_PX}
              height={CANVAS_SIZE_PX}
              tabIndex={disabled ? -1 : 0}
              role="application"
              aria-label="16 by 16 pixel icon canvas"
              aria-describedby="pixel-canvas-status"
              data-testid="pixel-studio-canvas"
              data-painted-count={paintedCount}
              data-cursor-row={cursor.row + 1}
              data-cursor-col={cursor.col + 1}
              data-cursor-value={currentCellValue || 'empty'}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointerStroke}
              onPointerLeave={endPointerStroke}
              onKeyDown={handleCanvasKeyDown}
              onFocus={() => setCanvasFocused(true)}
              onBlur={() => setCanvasFocused(false)}
              className="block h-full w-full cursor-crosshair select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            />
          </div>

          <div
            id="pixel-canvas-status"
            aria-live="polite"
            data-testid="pixel-canvas-status"
            className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#475569]"
          >
            <span>
              Row {cursor.row + 1} Col {cursor.col + 1}: {currentCellValue || 'empty'}
            </span>
            <span>{paintedCount} / 256 painted</span>
          </div>
        </div>

        {/* Right: Accessible Palette, Draw/Erase/Undo/Redo/Reset Tools & Live 48x48 Preview */}
        <div className="space-y-5 rounded-[14px] border border-[#CBD5E1] bg-white p-5">
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              {language === 'am' ? 'ቀለም ይምረጡ (8 ቀለሞች)' : 'Project Palette (8 Colours)'}
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {theme.studioPalette.map((swatch) => {
                const isActive = tool === 'paint' && activeColor.toUpperCase() === swatch.hex.toUpperCase();
                return (
                  <Tooltip
                    key={swatch.hex}
                    text={language === 'am' ? swatch.nameAm : swatch.nameEn}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={language === 'am' ? swatch.nameAm : swatch.nameEn}
                      aria-pressed={isActive}
                      data-testid={`swatch-${swatch.hex.replace('#', '')}`}
                      onClick={() => {
                        setSelectedColor(swatch.hex);
                        setTool('paint');
                      }}
                      style={{ backgroundColor: swatch.hex }}
                      className={[
                        'h-11 w-full rounded-[8px] border cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]',
                        isActive ? 'ring-2 ring-offset-2 ring-[#1D4ED8] border-[#0F172A]' : 'border-[#64748B]',
                      ].join(' ')}
                    />
                  </Tooltip>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant={tool === 'paint' ? 'primary' : 'secondary'}
              disabled={disabled}
              aria-pressed={tool === 'paint'}
              data-testid="tool-draw-btn"
              onClick={() => setTool('paint')}
            >
              <Paintbrush className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Paint}</span>
            </Button>
            <Button
              variant={tool === 'erase' ? 'primary' : 'secondary'}
              disabled={disabled}
              aria-pressed={tool === 'erase'}
              data-testid="tool-erase-btn"
              onClick={() => setTool('erase')}
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Erase}</span>
            </Button>
            <Button
              variant="secondary"
              disabled={disabled || editorState.undoStack.length === 0}
              data-testid="tool-undo-btn"
              onClick={handleUndo}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Undo}</span>
            </Button>
            <Button
              variant="secondary"
              disabled={disabled || editorState.redoStack.length === 0}
              data-testid="tool-redo-btn"
              onClick={handleRedo}
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Redo}</span>
            </Button>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#EEF2F6]">
            <Button
              variant="secondary"
              fullWidth
              disabled={disabled || paintedCount === 0}
              data-testid="tool-reset-btn"
              onClick={() => setResetDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Reset}</span>
            </Button>
            <Button
              variant="secondary"
              fullWidth
              disabled={disabled}
              data-testid="tool-starter-btn"
              onClick={handleLoadStarter}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05Starter}</span>
            </Button>
            <Button
              variant="ghost"
              fullWidth
              disabled={disabled}
              aria-pressed={showGuideGrid}
              data-testid="tool-guide-btn"
              onClick={() => setShowGuideGrid((prev) => !prev)}
            >
              <Grid className="h-4 w-4" aria-hidden="true" />
              <span>{t.s05HintToggle}</span>
            </Button>
          </div>

          {/* Live 48x48 Miniature Canvas Preview */}
          <div className="flex items-center gap-4 pt-3 border-t border-[#EEF2F6]">
            <div className="h-12 w-12 shrink-0 rounded-[10px] border border-[#64748B] bg-white overflow-hidden">
              <canvas
                ref={previewCanvasRef}
                width={48}
                height={48}
                aria-label="48 by 48 live miniature preview"
                className="block h-full w-full"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F172A]">48×48 Preview</p>
              <p className="text-xs text-[#475569]">{theme.iconDirection}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Reset Confirmation Dialog — prevents accidental wipe */}
      <Dialog
        open={resetDialogOpen}
        title={t.s05ResetConfirmTitle}
        description={t.s05ResetConfirmBody}
        onClose={() => setResetDialogOpen(false)}
      >
        <div data-testid="reset-confirm-dialog" className="flex flex-wrap justify-end gap-3">
          <Button
            variant="secondary"
            data-testid="reset-cancel-btn"
            onClick={() => setResetDialogOpen(false)}
          >
            {t.s05ResetConfirmCancel}
          </Button>
          <Button
            variant="danger"
            data-testid="reset-confirm-btn"
            onClick={handleConfirmReset}
          >
            {t.s05ResetConfirmYes}
          </Button>
        </div>
      </Dialog>
    </>
  );
};
