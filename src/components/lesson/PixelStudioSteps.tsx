import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, Save } from 'lucide-react';
import { projectThemes, type ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import { projectCatalog } from '../../i18n/translations';
import {
  MAX_ASSET_BYTE_SIZE,
  countPaintedPixels,
  utf8ByteLength,
  type PixelEditorState,
  type PixelGrid,
} from '../../models/pixelGridModel';
import {
  exportPixelGridPng,
  type ExportIconSizePx,
} from '../../utils/pixelExport';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { PixelIconCanvas, type PixelEditReason } from '../ui/PixelIconCanvas';
import { SaveConfirmation } from '../ui/SaveConfirmation';
import { ProjectIdentityBanner } from './ProjectIllustration';

export type SaveUiStatus = 'idle' | 'saving' | 'autosaved' | 'saved' | 'error';

export interface PixelEditorStepProps {
  projectId: ProjectId;
  editorState: PixelEditorState;
  onEditorStateChange: (nextState: PixelEditorState, reason: PixelEditReason) => void;
  onExplicitSave: () => void;
  onRetrySave: () => void;
  onPreview: () => void;
  onBackToConfirmation: () => void;
  saveStatus: SaveUiStatus;
  warningMessage: string | null;
  saveErrorMessage: string | null;
  onLoadStarterFromWarning: () => void;
}

export const PixelEditorStep: React.FC<PixelEditorStepProps> = ({
  projectId,
  editorState,
  onEditorStateChange,
  onExplicitSave,
  onRetrySave,
  onPreview,
  onBackToConfirmation,
  saveStatus,
  warningMessage,
  saveErrorMessage,
  onLoadStarterFromWarning,
}) => {
  const { language, t } = usePreferences();
  const catalogItem = projectCatalog[projectId];
  const theme = projectThemes[projectId];
  const paintedCount = countPaintedPixels(editorState.grid);

  return (
    <section className="space-y-6" data-testid="stage-icon-studio">
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.s05Title}</h1>
          <p className="mt-1 text-base text-[#334155]">
            {t.s05Subtitle} ({catalogItem.title[language]})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {saveStatus === 'saving' && (
            <span className="font-mono text-xs text-[#475569]" data-testid="draft-status-text">
              {t.s05SavingDraft}
            </span>
          )}
          {(saveStatus === 'autosaved' || saveStatus === 'saved') && (
            <span
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#065F46]"
              data-testid="draft-status-text"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.s05Autosaved}</span>
            </span>
          )}
          <Button variant="secondary" onClick={onBackToConfirmation} data-testid="s05-back-btn">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </Button>
        </div>
      </div>

      {warningMessage && (
        <ErrorMessage
          severity="warning"
          title="Icon Check"
          message={warningMessage}
          actionLabel={t.s05Starter}
          onAction={onLoadStarterFromWarning}
        />
      )}

      {saveErrorMessage && (
        <div data-testid="save-error-banner">
          <ErrorMessage
            severity="error"
            title={t.s05SaveFailedTitle}
            message={saveErrorMessage}
            actionLabel={t.s05RetrySave}
            actionTestId="retry-save-btn"
            onAction={onRetrySave}
          />
        </div>
      )}

      {saveStatus === 'saved' && !saveErrorMessage && (
        <div data-testid="s05-save-confirmation">
          <SaveConfirmation title={t.s05SaveIcon} description={t.s06SavedNotice} />
        </div>
      )}

      <PixelIconCanvas
        projectId={projectId}
        editorState={editorState}
        onEditorStateChange={onEditorStateChange}
        starterSketch={catalogItem.starterSketch}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="font-mono text-xs text-[#475569]">
          16×16 grid (PROPOSED · UNVALIDATED) · Max saved asset {Math.round(MAX_ASSET_BYTE_SIZE / 1024)} KB · {paintedCount} painted
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            data-testid="s05-save-icon-btn"
            loading={saveStatus === 'saving'}
            onClick={onExplicitSave}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{t.s05SaveIcon}</span>
          </Button>
          <Button
            variant="primary"
            customAccentHex={theme.accent}
            data-testid="preview-icon-btn"
            onClick={onPreview}
          >
            <span>{t.s05PreviewButton}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export interface PixelPreviewStepProps {
  projectId: ProjectId;
  grid: PixelGrid;
  exportedSizes: ExportIconSizePx[];
  saveStatus: SaveUiStatus;
  saveErrorMessage: string | null;
  onLooksGoodSave: () => void;
  onRetrySave: () => void;
  onKeepEditing: () => void;
  onExportPng: (size: 128 | 96) => void;
  onContinueHandoff: () => void;
}

export const PixelPreviewStep: React.FC<PixelPreviewStepProps> = ({
  projectId,
  grid,
  exportedSizes,
  saveStatus,
  saveErrorMessage,
  onLooksGoodSave,
  onRetrySave,
  onKeepEditing,
  onExportPng,
  onContinueHandoff,
}) => {
  const { language, t } = usePreferences();
  const catalogItem = projectCatalog[projectId];
  const theme = projectThemes[projectId];

  const png128 = useMemo(() => exportPixelGridPng(grid, 128), [grid]);
  const png96 = useMemo(() => exportPixelGridPng(grid, 96), [grid]);
  const estimatedAssetBytes = useMemo(
    () => png128.byteSize + utf8ByteLength(JSON.stringify(grid)),
    [grid, png128.byteSize]
  );

  return (
    <section
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
      data-testid="stage-icon-preview"
    >
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.s06Title}</h1>
        <p className="mt-1 text-base text-[#334155]">{t.s06Subtitle}</p>
      </div>

      {/* Multi-size Icon Preview: Phone Home Tile (48x48), 96x96 Sheet, 128x128 Master */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <div className="rounded-[14px] border border-[#CBD5E1] bg-[#EEF2F6] p-6 space-y-6">
          <div className="flex flex-wrap items-end justify-around gap-6">
            {/* Phone Launcher 48x48 Preview */}
            <div className="flex flex-col items-center">
              <div className="w-40 rounded-[20px] border-2 border-[#334155] bg-[#0F172A] p-4 text-center text-white">
                <div className="mx-auto h-12 w-12 rounded-[12px] bg-white p-1 flex items-center justify-center overflow-hidden">
                  <img
                    src={png128.dataUrl}
                    alt="48 by 48 phone app launcher icon preview"
                    className="h-full w-full object-contain [image-rendering:pixelated]"
                  />
                </div>
                <p className="mt-2.5 text-xs font-semibold text-white truncate">
                  {catalogItem.title[language]}
                </p>
              </div>
              <span className="mt-2 font-mono text-xs text-[#475569]">Phone Icon · 48×48</span>
            </div>

            {/* 96x96 Sheet Preview */}
            <div className="flex flex-col items-center">
              <div className="h-24 w-24 rounded-[16px] border border-[#CBD5E1] bg-white p-2 flex items-center justify-center">
                <img
                  src={png96.dataUrl}
                  alt="96 by 96 icon preview"
                  className="h-full w-full object-contain [image-rendering:pixelated]"
                />
              </div>
              <span className="mt-2 font-mono text-xs text-[#475569]">App Sheet · 96×96</span>
            </div>

            {/* 128x128 Export Master Preview */}
            <div className="flex flex-col items-center">
              <div className="h-32 w-32 rounded-[16px] border border-[#64748B] bg-white p-2 flex items-center justify-center">
                <img
                  src={png128.dataUrl}
                  alt="128 by 128 export PNG preview"
                  className="h-full w-full object-contain [image-rendering:pixelated]"
                />
              </div>
              <span className="mt-2 font-mono text-xs text-[#0F172A] font-semibold">
                Export Master · 128×128
              </span>
            </div>
          </div>

          <p className="font-mono text-xs text-[#475569] text-center" data-testid="asset-contract-meta">
            PROPOSED format: image/png (128×128) + editable JSON · Size: {estimatedAssetBytes} /{' '}
            {MAX_ASSET_BYTE_SIZE} bytes
          </p>
        </div>

        {/* Actions: Save, Keep Editing, Export PNG */}
        <div className="space-y-3">
          <Button
            variant="primary"
            customAccentHex={theme.accent}
            fullWidth
            loading={saveStatus === 'saving'}
            data-testid="save-icon-btn"
            onClick={onLooksGoodSave}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{t.s06LooksGoodSave}</span>
          </Button>

          <Button
            variant="secondary"
            fullWidth
            data-testid="keep-editing-btn"
            onClick={onKeepEditing}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.s06KeepEditing}</span>
          </Button>

          <div className="pt-2 border-t border-[#EEF2F6] space-y-2.5">
            <Button
              variant="secondary"
              fullWidth
              data-testid="export-png-128-btn"
              onClick={() => onExportPng(128)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.s06Download128}</span>
            </Button>
            <Button
              variant="ghost"
              fullWidth
              data-testid="export-png-96-btn"
              onClick={() => onExportPng(96)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.s06Download96}</span>
            </Button>
          </div>
        </div>
      </div>

      {saveErrorMessage && (
        <div data-testid="save-error-banner">
          <ErrorMessage
            severity="error"
            title={t.s05SaveFailedTitle}
            message={saveErrorMessage}
            actionLabel={t.s05RetrySave}
            actionTestId="retry-save-btn"
            onAction={onRetrySave}
          />
        </div>
      )}

      {(saveStatus === 'saved' || exportedSizes.length > 0) && !saveErrorMessage && (
        <div data-testid="s06-save-confirmation">
          <SaveConfirmation
            title={exportedSizes.length > 0 ? 'Saved & PNG Exported Locally' : 'Icon Saved Locally'}
            description={t.s06SavedNotice}
          />
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-[#EEF2F6]">
        <Button
          variant="primary"
          data-testid="continue-handoff-btn"
          onClick={onContinueHandoff}
        >
          <span>{t.s06ContinueHandoff}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
};

/**
 * Custom hook encapsulating debounced local autosave + flush-on-leave + single `icon_edit_started` guarantee.
 */
export function usePixelAutosaveController(options: {
  grid: PixelGrid;
  dirty: boolean;
  active: boolean;
  onPersistDraft: (grid: PixelGrid) => Promise<void>;
  debounceMs?: number;
}): {
  flushNow: () => Promise<void>;
} {
  const { grid, dirty, active, onPersistDraft, debounceMs = 250 } = options;
  const timerRef = useRef<number | null>(null);
  const latestGridRef = useRef<PixelGrid>(grid);
  const latestDirtyRef = useRef<boolean>(dirty);
  const persistRef = useRef(onPersistDraft);

  useEffect(() => {
    latestGridRef.current = grid;
    latestDirtyRef.current = dirty;
  }, [grid, dirty]);

  useEffect(() => {
    persistRef.current = onPersistDraft;
  }, [onPersistDraft]);

  const flushNow = useMemo(
    () => async () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (latestDirtyRef.current) {
        await persistRef.current(latestGridRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!active || !dirty) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      void persistRef.current(latestGridRef.current);
    }, debounceMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, dirty, grid, debounceMs]);

  // Flush pending work when page hides / closes
  useEffect(() => {
    if (!active) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && latestDirtyRef.current) {
        void persistRef.current(latestGridRef.current);
      }
    };
    const handleBeforeUnload = () => {
      if (latestDirtyRef.current) {
        void persistRef.current(latestGridRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [active]);

  return { flushNow };
}
