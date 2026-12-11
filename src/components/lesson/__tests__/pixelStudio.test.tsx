// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PreferencesProvider } from '../../../context/PreferencesContext';
import {
  MINIMUM_PAINTED_PIXELS,
  countPaintedPixels,
  createEditorState,
  createEmptyGrid,
  type PixelEditorState,
} from '../../../models/pixelGridModel';
import { projectCatalog } from '../../../i18n/translations';
import {
  PixelEditorStep,
  PixelPreviewStep,
  type SaveUiStatus,
} from '../PixelStudioSteps';
import type { PixelEditReason } from '../../ui/PixelIconCanvas';
import { useRef, useState } from 'react';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

interface HarnessProps {
  shouldFailSave?: () => boolean;
  onEvent: (name: string) => void;
}

const PixelStudioHarness: React.FC<HarnessProps> = ({ shouldFailSave, onEvent }) => {
  const [step, setStep] = useState<'edit' | 'preview'>('edit');
  const [editorState, setEditorState] = useState<PixelEditorState>(() =>
    createEditorState(createEmptyGrid())
  );
  const [saveStatus, setSaveStatus] = useState<SaveUiStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [exportedSizes, setExportedSizes] = useState<Array<128 | 96 | 512>>([]);
  const editStartedRef = useRef(false);

  const handleStateChange = (next: PixelEditorState, reason: PixelEditReason) => {
    setEditorState(next);
    setSaveStatus('idle');
    if (countPaintedPixels(next.grid) >= MINIMUM_PAINTED_PIXELS) {
      setWarning(null);
    }
    if (
      !editStartedRef.current &&
      (reason === 'paint' || reason === 'erase' || reason === 'reset' || reason === 'starter')
    ) {
      editStartedRef.current = true;
      onEvent('icon_edit_started');
    }
  };

  const handleSave = () => {
    onEvent('icon_save_started');
    setSaveStatus('saving');
    if (shouldFailSave?.()) {
      setSaveStatus('error');
      setSaveError('Your drawing is still safe on screen. Try saving again. (Simulated error)');
      onEvent('icon_save_failed');
      return;
    }
    setSaveStatus('saved');
    setSaveError(null);
    onEvent('icon_save_succeeded');
  };

  return (
    <PreferencesProvider>
      {step === 'edit' ? (
        <PixelEditorStep
          projectId="P01"
          editorState={editorState}
          onEditorStateChange={handleStateChange}
          onExplicitSave={handleSave}
          onRetrySave={handleSave}
          onPreview={() => {
            if (countPaintedPixels(editorState.grid) < MINIMUM_PAINTED_PIXELS) {
              setWarning('Paint at least 4 squares (or load a starter sketch) before previewing.');
              return;
            }
            onEvent('icon_previewed');
            setStep('preview');
          }}
          onBackToConfirmation={() => undefined}
          saveStatus={saveStatus}
          warningMessage={warning}
          saveErrorMessage={saveError}
          onLoadStarterFromWarning={() =>
            handleStateChange(
              {
                grid: projectCatalog.P01.starterSketch.map((r) => [...r]),
                undoStack: [editorState.grid],
                redoStack: [],
                dirty: true,
              },
              'starter'
            )
          }
        />
      ) : (
        <PixelPreviewStep
          projectId="P01"
          grid={editorState.grid}
          exportedSizes={exportedSizes}
          saveStatus={saveStatus}
          saveErrorMessage={saveError}
          onLooksGoodSave={handleSave}
          onRetrySave={handleSave}
          onKeepEditing={() => setStep('edit')}
          onExportPng={(size) => {
            setExportedSizes((prev) => [...prev, size]);
            onEvent('icon_export_succeeded');
          }}
          onContinueHandoff={() => undefined}
        />
      )}
    </PreferencesProvider>
  );
};

describe('Stage 7 Pixel Studio Components (S05 & S06)', () => {
  it('TC-PIS-01..06: paints via keyboard, logs icon_edit_started ONCE across many pixels, erases, undoes/redoes, and requires Reset confirmation', () => {
    const emitted: string[] = [];
    render(<PixelStudioHarness onEvent={(name) => emitted.push(name)} />);

    const canvas = screen.getByTestId('pixel-studio-canvas');

    // Paint 5 pixels via keyboard cursor movement + Space
    fireEvent.focus(canvas);
    fireEvent.keyDown(canvas, { key: ' ' });
    fireEvent.keyDown(canvas, { key: 'ArrowRight' });
    fireEvent.keyDown(canvas, { key: ' ' });
    fireEvent.keyDown(canvas, { key: 'ArrowRight' });
    fireEvent.keyDown(canvas, { key: ' ' });
    fireEvent.keyDown(canvas, { key: 'ArrowRight' });
    fireEvent.keyDown(canvas, { key: ' ' });
    fireEvent.keyDown(canvas, { key: 'ArrowDown' });
    fireEvent.keyDown(canvas, { key: ' ' });

    expect(canvas).toHaveAttribute('data-painted-count', '5');
    // Crucial privacy & taxonomy rule: NEVER per-pixel events!
    expect(emitted.filter((e) => e === 'icon_edit_started')).toHaveLength(1);

    // Erase last cell via Erase tool + Space
    fireEvent.click(screen.getByTestId('tool-erase-btn'));
    fireEvent.keyDown(canvas, { key: ' ' });
    expect(canvas).toHaveAttribute('data-painted-count', '4');

    // Undo restores erased pixel -> Redo re-erases it
    fireEvent.click(screen.getByTestId('tool-undo-btn'));
    expect(canvas).toHaveAttribute('data-painted-count', '5');
    fireEvent.click(screen.getByTestId('tool-redo-btn'));
    expect(canvas).toHaveAttribute('data-painted-count', '4');

    // Reset opens confirmation dialog; Cancel preserves work; Confirm clears work
    fireEvent.click(screen.getByTestId('tool-reset-btn'));
    expect(screen.getByTestId('reset-confirm-dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('reset-cancel-btn'));
    expect(canvas).toHaveAttribute('data-painted-count', '4');

    fireEvent.click(screen.getByTestId('tool-reset-btn'));
    fireEvent.click(screen.getByTestId('reset-confirm-btn'));
    expect(canvas).toHaveAttribute('data-painted-count', '0');

    // Undo after reset brings pixels right back before Preview
    fireEvent.click(screen.getByTestId('tool-undo-btn'));
    expect(canvas).toHaveAttribute('data-painted-count', '4');

    // Preview shows multi-size launcher views & Keep editing returns cleanly
    fireEvent.click(screen.getByTestId('preview-icon-btn'));
    expect(screen.getByTestId('stage-icon-preview')).toBeInTheDocument();
    expect(screen.getByText(/Phone Icon · 48×48/i)).toBeInTheDocument();
    expect(screen.getByText(/Export Master · 128×128/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('keep-editing-btn'));
    expect(screen.getByTestId('pixel-studio-canvas')).toHaveAttribute('data-painted-count', '4');
  });

  it('TC-PIS-07 & TC-PIS-10: handles failed-save simulation without losing pixels and succeeds cleanly on Retry Save', () => {
    const emitted: string[] = [];
    let fail = true;

    render(
      <PixelStudioHarness
        shouldFailSave={() => fail}
        onEvent={(name) => emitted.push(name)}
      />
    );

    const canvas = screen.getByTestId('pixel-studio-canvas');
    // Load starter sketch -> triggers explicit Save -> fails cleanly
    fireEvent.click(screen.getByTestId('tool-starter-btn'));
    const paintedBeforeFail = canvas.getAttribute('data-painted-count');
    expect(Number(paintedBeforeFail)).toBeGreaterThan(10);

    fireEvent.click(screen.getByTestId('s05-save-icon-btn'));
    expect(screen.getByTestId('save-error-banner')).toBeInTheDocument();
    expect(emitted).toContain('icon_save_started');
    expect(emitted).toContain('icon_save_failed');
    // Work is NEVER discarded
    expect(canvas).toHaveAttribute('data-painted-count', paintedBeforeFail);

    // Recover storage & Retry Save -> confirms saved
    fail = false;
    fireEvent.click(screen.getByTestId('retry-save-btn'));
    expect(screen.queryByTestId('save-error-banner')).not.toBeInTheDocument();
    expect(screen.getByTestId('s05-save-confirmation')).toBeInTheDocument();
    expect(emitted).toContain('icon_save_succeeded');

    // Also verify Looks good, save on S06
    fireEvent.click(screen.getByTestId('preview-icon-btn'));
    fireEvent.click(screen.getByTestId('save-icon-btn'));
    expect(screen.getByTestId('s06-save-confirmation')).toBeInTheDocument();
  });
});
