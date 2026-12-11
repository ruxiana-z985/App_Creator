import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Play, RotateCcw, SkipForward } from 'lucide-react';
import { motion, projectThemes, type ProjectId } from '../design/tokens';
import { usePreferences } from '../context/PreferencesContext';
import { introBeats, projectCatalog } from '../i18n/translations';
import {
  logLessonEvent,
  type EventResultCode,
  type TaxonomyEventName,
} from '../storage/eventLogger';
import type { LessonStage } from '../state/sessionStateMachine';
import {
  SessionEntrySchema,
  buildProjectAssetRecord,
  derivePseudonymousLearnerId,
  exportEventsToCsv,
  exportEventsToJson,
  sessionStorage,
} from '../storage/sessionStore';
import {
  countPaintedPixels,
  renderPixelGridToDataUrl,
  triggerLocalFileDownload,
  triggerTextFileDownload,
} from '../utils/pixelExport';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PixelIconGrid } from '../components/ui/PixelIconGrid';
import { ProgressIndicator } from '../components/ui/ProgressIndicator';
import { ProjectCard } from '../components/ui/ProjectCard';
import { SaveConfirmation } from '../components/ui/SaveConfirmation';

type StepIndex = 0 | 1 | 2 | 3 | 4 | 5; // S01..S06

const emptyGrid = (): string[][] => Array.from({ length: 16 }, () => Array(16).fill(''));

export const PrototypePage: React.FC = () => {
  const { language, reducedMotion, t } = usePreferences();

  const [step, setStep] = useState<StepIndex>(0);

  // S01 Identity State
  const [cohortCode, setCohortCode] = useState<string>('ADDIS-DEMO');
  const [seatToken, setSeatToken] = useState<string>('Seat-07');
  const [sessionId, setSessionId] = useState<string>('SES-DEMO-001');
  const [learnerId, setLearnerId] = useState<string>('LRN-ADDIS-DEMO-SEAT-07');
  const [s01Error, setS01Error] = useState<string | null>(null);
  const [s01Loading, setS01Loading] = useState<boolean>(false);

  // S02 Mission Intro State (D001 configurable beat timing)
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [captionOnly, setCaptionOnly] = useState<boolean>(false);
  const [autoAdvancePaused, setAutoAdvancePaused] = useState<boolean>(false);

  // S03-S04 Project Choice
  const [selectedProject, setSelectedProject] = useState<ProjectId>('P01');

  // S05-S06 Pixel Icon Studio & Export
  const [pixelGrid, setPixelGrid] = useState<string[][]>(() => emptyGrid());
  const [s05Error, setS05Error] = useState<string | null>(null);
  const [exportSaved, setExportSaved] = useState<boolean>(false);

  const logEvent = async (
    eventName: TaxonomyEventName,
    stage: LessonStage,
    options?: {
      sessionId?: string;
      learnerId?: string;
      cohortId?: string;
      projectId?: ProjectId;
      result?: EventResultCode;
    }
  ) => {
    await logLessonEvent({
      eventName,
      sessionId: options?.sessionId ?? sessionId,
      learnerId: options?.learnerId ?? learnerId,
      cohortId: options?.cohortId ?? (cohortCode.trim().toUpperCase() || 'ADDIS-DEMO'),
      projectId: options?.projectId,
      stage,
      result: options?.result,
    });
  };

  // D001 Configurable Beat Timer (paused automatically in Reduced Motion or manual interaction)
  useEffect(() => {
    if (step !== 1 || reducedMotion || autoAdvancePaused) return;
    if (beatIndex >= introBeats.length - 1) return;

    const durations = [
      motion.introBeatDurationsMs.beat1Spark,
      motion.introBeatDurationsMs.beat2Purpose,
      motion.introBeatDurationsMs.beat3Action,
    ];
    const timer = window.setTimeout(() => {
      setBeatIndex((prev) => Math.min(introBeats.length - 1, prev + 1));
    }, durations[beatIndex] ?? 15000);

    return () => window.clearTimeout(timer);
  }, [step, beatIndex, reducedMotion, autoAdvancePaused]);

  const png128Url = useMemo(
    () => (step === 5 ? renderPixelGridToDataUrl(pixelGrid, 128) : ''),
    [step, pixelGrid]
  );

  const png96Url = useMemo(
    () => (step === 5 ? renderPixelGridToDataUrl(pixelGrid, 96) : ''),
    [step, pixelGrid]
  );

  const handleS01Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = SessionEntrySchema.safeParse({ cohortId: cohortCode, seatToken });
    if (!parsed.success) {
      setS01Error(t.s01ValidationError);
      return;
    }
    setS01Error(null);
    setS01Loading(true);

    const normalizedCohort = parsed.data.cohortId.toUpperCase();
    const nextLearnerId = derivePseudonymousLearnerId(normalizedCohort, parsed.data.seatToken);
    const nextSessionId = `SES-${normalizedCohort}-${parsed.data.seatToken.toUpperCase()}`;
    const nowIso = new Date().toISOString();
    setLearnerId(nextLearnerId);
    setSessionId(nextSessionId);

    try {
      await sessionStorage.saveSession({
        sessionId: nextSessionId,
        learnerId: nextLearnerId,
        cohortId: normalizedCohort,
        state: 'mission',
        previousState: 'session_started',
        stage: 'S02',
        selectedProjectId: selectedProject,
        language,
        reducedMotion,
        isIllustrativeDemo: true,
        startedAtIso: nowIso,
        updatedAtIso: nowIso,
      });
      await sessionStorage.saveProjectAsset(
        buildProjectAssetRecord({
          sessionId: nextSessionId,
          learnerId: nextLearnerId,
          projectId: selectedProject,
          grid: pixelGrid,
          exportedSizes: [],
          saved: false,
        })
      );
      await logEvent('SESSION.STARTED', 'S01', {
        sessionId: nextSessionId,
        learnerId: nextLearnerId,
        cohortId: normalizedCohort,
        result: 'ok',
      });
    } catch {
      // Non-blocking in sandboxed iframes
    }

    setS01Loading(false);
    setBeatIndex(0);
    setAutoAdvancePaused(false);
    setStep(1);
    await logEvent('INTRODUCTION.STARTED', 'S02', {
      sessionId: nextSessionId,
      learnerId: nextLearnerId,
      cohortId: normalizedCohort,
      result: 'beat_1',
    });
  };

  const handleSelectProject = async (pid: ProjectId) => {
    setSelectedProject(pid);
    await logEvent('PROJECT_SELECTION.SELECTED', 'S03', { projectId: pid });
    setStep(3);
  };

  const handleOpenStudio = async () => {
    // Pre-fill starter sketch only if grid is still blank so student never hits an empty void
    if (countPaintedPixels(pixelGrid) === 0) {
      setPixelGrid(projectCatalog[selectedProject].starterSketch.map((r) => [...r]));
    }
    await logEvent('PROJECT_SELECTION.CONFIRMED', 'S04', { projectId: selectedProject });
    await logEvent('PIXEL_ICON_STUDIO.OPENED', 'S05', { projectId: selectedProject });
    setStep(4);
  };

  const handlePreviewIcon = () => {
    if (countPaintedPixels(pixelGrid) < 4) {
      setS05Error(t.s05EmptyWarning);
      return;
    }
    setS05Error(null);
    setExportSaved(false);
    setStep(5);
  };

  const handleDownloadPng = async (size: 128 | 96) => {
    const url = size === 128 ? png128Url : png96Url;
    if (!url) return;
    triggerLocalFileDownload(url, `gursha-${selectedProject}-icon-${size}.png`);
    setExportSaved(true);
    await logEvent('icon_export_succeeded', 'S06', {
      projectId: selectedProject,
      result: size === 128 ? 'png_128' : 'png_96',
    });
  };

  const handleExportEvents = async (format: 'json' | 'csv') => {
    const events = await sessionStorage.listEvents(sessionId);
    if (format === 'json') {
      triggerTextFileDownload(exportEventsToJson(events), `${sessionId}-events.json`, 'application/json');
    } else {
      triggerTextFileDownload(exportEventsToCsv(events), `${sessionId}-events.csv`, 'text/csv');
    }
  };

  const activeCatalogItem = projectCatalog[selectedProject];
  const activeTheme = projectThemes[selectedProject];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      {/* Persistent Illustrative Notice + Stepper */}
      <div className="rounded-[14px] border border-[#B45309] bg-[#FFFBEB] px-4 py-3 text-sm font-semibold text-[#92400E]">
        ILLUSTRATIVE, NOT REAL DATA — Clickable S01–S06 Prototype (D009 Local IndexedDB Sandbox)
      </div>

      <ProgressIndicator
        steps={t.stepLabels}
        currentStepIndex={step}
        onSelectStep={(idx) => setStep(idx as StepIndex)}
      />

      {/* S01: Student Identity */}
      {step === 0 && (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 max-w-2xl">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.s01Title}</h1>
          <p className="mt-2 text-base text-[#334155]">{t.s01Subtitle}</p>

          <form onSubmit={handleS01Submit} className="mt-6 space-y-4">
            <label className="block text-sm font-semibold text-[#0F172A]">
              {t.s01CohortLabel}
              <input
                type="text"
                value={cohortCode}
                onChange={(e) => setCohortCode(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base text-[#0F172A] font-mono"
              />
            </label>

            <label className="block text-sm font-semibold text-[#0F172A]">
              {t.s01SeatLabel}
              <input
                type="text"
                value={seatToken}
                onChange={(e) => setSeatToken(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base text-[#0F172A] font-mono"
              />
            </label>

            <p className="text-sm font-medium text-[#475569]">{t.s01PrivacyNote}</p>

            {s01Error && (
              <ErrorMessage
                severity="error"
                title="Entry Check"
                message={s01Error}
                actionLabel={t.s01DemoButton}
                onAction={() => {
                  setCohortCode('ADDIS-DEMO');
                  setSeatToken('Seat-07');
                  setS01Error(null);
                }}
              />
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" variant="primary" loading={s01Loading}>
                <span>{t.s01StartButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setCohortCode('ADDIS-DEMO');
                  setSeatToken('Seat-07');
                  setS01Error(null);
                }}
              >
                {t.s01DemoButton}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* S02: Mission Introduction */}
      {step === 1 && (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-[#0F172A]">{t.s02Title}</h1>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                aria-pressed={captionOnly}
                onClick={() => setCaptionOnly((prev) => !prev)}
              >
                {t.s02CaptionOnly}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setBeatIndex(0);
                  setAutoAdvancePaused(false);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t.s02Replay}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await logEvent('INTRODUCTION.SKIPPED', 'S02', { result: 'skipped' });
                  setStep(2);
                }}
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
                <span>{t.s02Skip}</span>
              </Button>
            </div>
          </div>

          {/* Beat Cards */}
          {reducedMotion ? (
            // Reduced Motion Variant: all 3 beats shown cleanly side-by-side with zero timer jumps
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {introBeats.map((beat) => (
                <div
                  key={beat.id}
                  className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-2"
                >
                  <p className="font-mono text-xs font-semibold text-[#1E40AF]">
                    Beat {beat.id} · {beat.question[language]}
                  </p>
                  <p className={`text-base text-[#0F172A] ${language === 'am' ? 'leading-[1.8]' : 'leading-[1.6]'}`}>
                    {beat.caption[language]}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#1E40AF]">
                  Beat {beatIndex + 1} / {introBeats.length} · {introBeats[beatIndex].question[language]}
                </span>
                <span className="font-mono text-xs text-[#475569]">
                  D001 Config Duration: ~14–18s/beat
                </span>
              </div>

              {!captionOnly && (
                <div className="grid grid-cols-3 gap-3 max-w-lg">
                  {['1. Pick App', '2. Paint Icon', '3. App Inventor'].map((label, idx) => (
                    <div
                      key={label}
                      className={`rounded-[10px] border p-3 text-center text-sm font-semibold transition-colors duration-200 ${
                        idx === beatIndex
                          ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                          : 'bg-white text-[#334155] border-[#CBD5E1]'
                      }`}
                    >
                      {label}
                    </div>
                  ))}
                </div>
              )}

              <p className={`text-xl font-semibold text-[#0F172A] ${language === 'am' ? 'leading-[1.8]' : 'leading-[1.5]'}`}>
                {introBeats[beatIndex].caption[language]}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                {beatIndex < introBeats.length - 1 ? (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setAutoAdvancePaused(true);
                      setBeatIndex((prev) => prev + 1);
                    }}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{t.s02Next}</span>
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={async () => {
                      await logEvent('INTRODUCTION.COMPLETED', 'S02', { result: 'beat_3' });
                      setStep(2);
                    }}
                  >
                    <span>{t.s02ChooseApp}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {reducedMotion && (
            <div>
              <Button
                variant="primary"
                onClick={async () => {
                  await logEvent('INTRODUCTION.COMPLETED', 'S02', { result: 'beat_3' });
                  setStep(2);
                }}
              >
                <span>{t.s02ChooseApp}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </section>
      )}

      {/* S03: Project Selection */}
      {step === 2 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{t.s03Title}</h1>
              <p className="mt-1 text-base text-[#334155]">{t.s03Subtitle}</p>
            </div>
            <Button variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.s03BackIntro}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(['P01', 'P02', 'P03', 'P04'] as ProjectId[]).map((pid) => (
              <ProjectCard
                key={pid}
                projectId={pid}
                selected={selectedProject === pid}
                onSelect={handleSelectProject}
                actionLabel={t.s03SelectButton}
              />
            ))}
          </div>
        </section>
      )}

      {/* S04: Project Confirmation */}
      {step === 3 && (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span
                className="font-mono text-xs font-semibold"
                style={{ color: activeTheme.accentTextOnTint }}
              >
                {selectedProject} · {activeTheme.motifName}
              </span>
              <h1 className="mt-1 text-2xl font-bold text-[#0F172A]">
                {t.s04Title}: {activeCatalogItem.title[language]}
              </h1>
              <p className="mt-2 text-base text-[#334155]">{t.s04Subtitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-3">
              <h2 className="text-base font-bold text-[#0F172A]">{t.s04ComponentsHeading}</h2>
              <ul className="space-y-2 text-sm font-mono text-[#334155]">
                {activeCatalogItem.componentsList.map((comp) => (
                  <li key={comp} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#065F46] shrink-0" aria-hidden="true" />
                    <span>{comp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-[10px] border p-5 space-y-3"
              style={{ backgroundColor: activeTheme.tintBg, borderColor: activeTheme.border }}
            >
              <h2 className="text-base font-bold" style={{ color: activeTheme.accentTextOnTint }}>
                {t.s04ButtonGoalHeading}
              </h2>
              <p className="text-base font-medium text-[#0F172A]">
                {activeCatalogItem.buttonGoal[language]}
              </p>
              <p className="text-xs text-[#475569]">
                Icon direction: {activeTheme.iconDirection}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" customAccentHex={activeTheme.accent} onClick={handleOpenStudio}>
              <span>{t.s04OpenStudio}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.s04ChangeProject}</span>
            </Button>
          </div>
        </section>
      )}

      {/* S05: Pixel Icon Studio */}
      {step === 4 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{t.s05Title}</h1>
              <p className="mt-1 text-base text-[#334155]">{t.s05Subtitle}</p>
            </div>
            <Button variant="secondary" onClick={() => setStep(3)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>
          </div>

          {s05Error && (
            <ErrorMessage
              severity="warning"
              title="Icon Check"
              message={s05Error}
              actionLabel={t.s05Starter}
              onAction={() => {
                setPixelGrid(activeCatalogItem.starterSketch.map((r) => [...r]));
                setS05Error(null);
              }}
            />
          )}

          <PixelIconGrid
            projectId={selectedProject}
            grid={pixelGrid}
            onChange={(next) => {
              setPixelGrid(next);
              if (countPaintedPixels(next) >= 4) setS05Error(null);
            }}
            starterSketch={activeCatalogItem.starterSketch}
          />

          <div className="flex justify-end">
            <Button variant="primary" onClick={handlePreviewIcon}>
              <span>{t.s05PreviewButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </section>
      )}

      {/* S06: Icon Preview & PNG Export */}
      {step === 5 && (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{t.s06Title}</h1>
            <p className="mt-1 text-base text-[#334155]">{t.s06Subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Simulated Phone Home Tile */}
            <div className="rounded-[14px] border border-[#CBD5E1] bg-[#EEF2F6] p-8 flex flex-col items-center justify-center">
              <div className="w-48 rounded-[20px] border-2 border-[#334155] bg-[#0F172A] p-6 text-center text-white">
                <div className="mx-auto h-24 w-24 rounded-[18px] bg-white p-2 flex items-center justify-center overflow-hidden">
                  {png128Url && (
                    <img
                      src={png128Url}
                      alt="Preview of your 16x16 pixel icon"
                      className="h-full w-full object-contain [image-rendering:pixelated]"
                    />
                  )}
                </div>
                <p className="mt-3 text-xs font-semibold text-white truncate">
                  {activeCatalogItem.title[language]}
                </p>
              </div>
              <p className="mt-3 font-mono text-xs text-[#475569]">
                Launcher Preview · {learnerId}
              </p>
            </div>

            <div className="space-y-4">
              <Button variant="primary" fullWidth onClick={() => handleDownloadPng(128)}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.s06Download128}</span>
              </Button>
              <Button variant="secondary" fullWidth onClick={() => handleDownloadPng(96)}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.s06Download96}</span>
              </Button>
              <Button variant="ghost" fullWidth onClick={() => setStep(4)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t.s06KeepEditing}</span>
              </Button>
            </div>
          </div>

          {exportSaved && (
            <SaveConfirmation
              title="PNG Exported Locally"
              description={t.s06SavedNotice}
              downloadLabel={t.s06ExportEvents}
              onDownloadAgain={() => handleExportEvents('json')}
              secondaryLabel="Export CSV"
              onSecondary={() => handleExportEvents('csv')}
            />
          )}

          {!exportSaved && (
            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#EEF2F6]">
              <Button variant="secondary" onClick={() => handleExportEvents('json')}>
                {t.s06ExportEvents}
              </Button>
              <Button variant="ghost" onClick={() => handleExportEvents('csv')}>
                Export Prototype Events (CSV)
              </Button>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
