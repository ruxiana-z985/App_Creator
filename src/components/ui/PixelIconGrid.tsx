import React, { useState } from 'react';
import type { ProjectId } from '../../design/tokens';
import {
  createEditorState,
  gridsEqual,
  type PixelEditorState,
  type PixelGrid,
} from '../../models/pixelGridModel';
import { PixelIconCanvas } from './PixelIconCanvas';

export interface PixelIconGridProps {
  projectId: ProjectId;
  grid: string[][];
  onChange: (nextGrid: string[][]) => void;
  starterSketch: string[][];
  disabled?: boolean;
}

/**
 * Compatibility adapter wrapping the Stage 7 PixelIconCanvas over simple controlled `grid`/`onChange`
 * props used by DesignGalleryPage and PrototypePage.
 */
export const PixelIconGrid: React.FC<PixelIconGridProps> = ({
  projectId,
  grid,
  onChange,
  starterSketch,
  disabled = false,
}) => {
  const [editorState, setEditorState] = useState<PixelEditorState>(() => createEditorState(grid));

  const effectiveEditorState: PixelEditorState = gridsEqual(editorState.grid, grid)
    ? editorState
    : { ...editorState, grid: grid.map((r) => [...r]) };

  const handleStateChange = (next: PixelEditorState) => {
    setEditorState(next);
    onChange(next.grid);
  };

  return (
    <PixelIconCanvas
      projectId={projectId}
      editorState={effectiveEditorState}
      onEditorStateChange={handleStateChange}
      starterSketch={starterSketch as PixelGrid}
      disabled={disabled}
    />
  );
};
