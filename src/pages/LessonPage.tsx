import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  UserCheck,
  UserX,
} from 'lucide-react';
import type { ProjectId } from '../design/tokens';
import { usePreferences } from '../context/PreferencesContext';
import { AMHARIC_REVIEW_STATUS, projectCatalog } from '../i18n/translations';
import {
  ensureFakeDemoRosterSeeded,
  listRosterForCohort,
  type IdentityMappingRecord,
} from '../storage/identityStore';
import {
  SessionEntrySchema,
  buildProjectAssetRecord,
  derivePseudonymousLearnerId,
  exportEventsToCsv,
  exportEventsToJson,
  sessionStorage,
  type EventSource,
  type ExplanationFormat,
  type LearnerSessionRecord,
  type ProjectRubricLevel,
  type SkillLevelStatus,
} from '../storage/sessionStore';
import {
  APP_VERSION,
  detectCoarseDeviceType,
  logLessonEvent,
  type EventResultCode,
  type TaxonomyEventName,
} from '../storage/eventLogger';
import { syncPendingEvents } from '../storage/syncManager';
import {
  resumeSession,
  stateToStage,
  stateToStepIndex,
  transitionSessionState,
  type ActiveLessonState,
  type LessonStage,
  type SessionState,
} from '../state/sessionStateMachine';
import {
  MINIMUM_PAINTED_PIXELS,
  countPaintedPixels,
  createEditorState,
  createEmptyGrid,
  parseGridJson,
  type PixelEditorState,
  type PixelGrid,
} from '../models/pixelGridModel';
import {
  exportPixelGridPng,
  triggerLocalFileDownload,
  triggerTextFileDownload,
  type ExportIconSizePx,
} from '../utils/pixelExport';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { type PixelEditReason } from '../components/ui/PixelIconCanvas';
import { ProgressIndicator } from '../components/ui/ProgressIndicator';
import { SaveConfirmation } from '../components/ui/SaveConfirmation';
import { MissionIntroStep } from '../components/lesson/MissionIntroStep';
import { ProjectSelectionStep } from '../components/lesson/ProjectSelectionStep';
import { ProjectConfirmationStep } from '../components/lesson/ProjectConfirmationStep';
import {
  PixelEditorStep,
  PixelPreviewStep,
  usePixelAutosaveController,
  type SaveUiStatus,
} from '../components/lesson/PixelStudioSteps';
import { AppInventorHandoffStep } from '../components/lesson/AppInventorHandoffStep';
import { AppInventorBuildKitStep } from '../components/lesson/AppInventorBuildKitStep';
import { LessonProgressStep } from '../components/lesson/LessonProgressStep';
import {
  FacilitatorCheckStep,
  type FacilitatorCheckPayload,
} from '../components/lesson/FacilitatorCheckStep';
import {
  SEVEN_OBSERVABLE_SKILLS,
  generateOfflineTaskCardsHtml,
  getPredictableIconFilename,
} from '../data/projectKits';

export const ACTIVE_SESSION_STORAGE_KEY = 'gursha_active_session_id';

export const LessonPage: React.FC = () => {
  const { language, reducedMotion, t } = usePreferences();

  // Recovery & Session Record
  const [initializing, setInitializing] = useState<boolean>(true);
  const [activeSession, setActiveSession] = useState<LearnerSessionRecord | null>(null);
  const [resumedNotice, setResumedNotice] = useState<boolean>(false);

  // S01 Roster & Identity Confirmation
  const [cohortFilter, setCohortFilter] = useState<string>('ADDIS-DEMO');
  const [availableCohorts, setAvailableCohorts] = useState<string[]>(['ADDIS-DEMO']);
  const [roster, setRoster] = useState<IdentityMappingRecord[]>([]);
  const [pendingCandidate, setPendingCandidate] = useState<IdentityMappingRecord | null>(null);
  const [manualCohort, setManualCohort] = useState<string>('ADDIS-DEMO');
  const [manualSeat, setManualSeat] = useState<string>('');
  const [s01Error, setS01Error] = useState<string | null>(null);

  // S03-S04 Project Selection & Confirmation (explicitly null — zero default pre-selection)
  const [selectedProject, setSelectedProject] = useState<ProjectId | null>(null);
  const [projectPickedInS03, setProjectPickedInS03] = useState<boolean>(false);

  // S05-S06 Pixel Icon Studio, Autosave & Export
  const [pixelEditorState, setPixelEditorState] = useState<PixelEditorState>(() => createEditorState());
  const [studioSubStep, setStudioSubStep] = useState<'edit' | 'preview'>('edit');
  const [s05Error, setS05Error] = useState<string | null>(null);
  const [saveUiStatus, setSaveUiStatus] = useState<SaveUiStatus>('idle');
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  const [assetCreatedAt, setAssetCreatedAt] = useState<string | undefined>(undefined);
  const [assetExplicitlySaved, setAssetExplicitlySaved] = useState<boolean>(false);
  const [exportedSizes, setExportedSizes] = useState<ExportIconSizePx[]>([]);
  const editStartedEmittedRef = useRef<boolean>(false);

  // S07 Handoff, S08 Offline Fallback & S09 Progress
  const [offlineFallbackOpen, setOfflineFallbackOpen] = useState<boolean>(false);
  const [iconDownloadedToComputer, setIconDownloadedToComputer] = useState<boolean>(false);
  const [buildingSubStep, setBuildingSubStep] = useState<'kit' | 'progress'>('kit');
  const [selfProgress, setSelfProgress] = useState<Record<string, boolean>>({});

  // S10 Facilitator Check + D004 Optional Explanation + Coded Experience Feedback
  const [skillsLevels, setSkillsLevels] = useState<Record<string, SkillLevelStatus>>({});
  const [rubricLevel, setRubricLevel] = useState<ProjectRubricLevel>('not_assessed');
  const [assistanceLevel, setAssistanceLevel] = useState<'none' | 'prompted' | 'guided'>('none');
  const [facilitatorNote, setFacilitatorNote] = useState<string>('');
  const [helpRequestedCount, setHelpRequestedCount] = useState<number>(0);
  const [explanationFormat, setExplanationFormat] = useState<ExplanationFormat | undefined>(undefined);
  const [writtenExplanation, setWrittenExplanation] = useState<string>('');
  const [feedbackResponses, setFeedbackResponses] = useState<Record<string, number>>({});
  const [feedbackHandled, setFeedbackHandled] = useState<'pending' | 'submitted' | 'skipped'>('pending');

  const loadRosterData = async (targetCohort: string) => {
    try {
      await ensureFakeDemoRosterSeeded();
      const storedCohorts = await sessionStorage.listCohorts();
      const cohortSet = new Set<string>(['ADDIS-DEMO', ...storedCohorts.map((c) => c.cohortId)]);
      setAvailableCohorts(Array.from(cohortSet).sort());
      const rows = await listRosterForCohort(targetCohort);
      setRoster(rows);
    } catch {
      setRoster([]);
    }
  };

  // Restore saved session automatically on mount / page reload
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      await loadRosterData('ADDIS-DEMO');
      try {
        const savedSessionId = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
        if (savedSessionId) {
          const existing = await sessionStorage.getSession(savedSessionId);
          if (existing && !cancelled) {
            let restored = existing;
            if (existing.state === 'interrupted' || existing.state === 'resumed') {
              const snap = resumeSession({
                state: existing.state,
                previousState: existing.previousState,
              });
              restored = {
                ...existing,
                state: snap.state,
                previousState: snap.previousState,
                stage: stateToStage(snap.state, snap.previousState),
                updatedAtIso: new Date().toISOString(),
              };
              await sessionStorage.saveSession(restored);
            }
            setActiveSession(restored);
            if (restored.selectedProjectId) {
              setSelectedProject(restored.selectedProjectId);
              setProjectPickedInS03(restored.stage === 'S04' || restored.state !== 'project_selection');
            } else {
              setSelectedProject(null);
              setProjectPickedInS03(false);
            }
            const asset = await sessionStorage.getProjectAsset(restored.sessionId);
            if (asset) {
              const parsedGrid = parseGridJson(asset.pixelMatrixJson);
              if (parsedGrid) {
                setPixelEditorState(createEditorState(parsedGrid));
              }
              setAssetCreatedAt(asset.created_at);
              setAssetExplicitlySaved(Boolean(asset.saved));
              if (asset.saved) {
                setSaveUiStatus('saved');
              }
              try {
                const parsedSizes = JSON.parse(asset.exportedSizesJson) as ExportIconSizePx[];
                if (Array.isArray(parsedSizes)) {
                  setExportedSizes(parsedSizes);
                }
              } catch {
                // Keep empty exportedSizes if malformed
              }
            }
            if (restored.state === 'icon') {
              setStudioSubStep(restored.stage === 'S06' ? 'preview' : 'edit');
            }
            if (restored.state === 'building') {
              setBuildingSubStep(restored.stage === 'S09' ? 'progress' : 'kit');
            }
            if (restored.selfProgressJson) {
              try {
                const parsedProgress = JSON.parse(restored.selfProgressJson) as Record<string, boolean>;
                if (parsedProgress && typeof parsedProgress === 'object') {
                  setSelfProgress(parsedProgress);
                }
              } catch {
                // Keep empty selfProgress if malformed
              }
            }
            const existingEvidence = await sessionStorage.getLearningEvidence(restored.sessionId);
            if (existingEvidence) {
              if (existingEvidence.sevenSkillsLevelsJson) {
                try {
                  setSkillsLevels(
                    JSON.parse(existingEvidence.sevenSkillsLevelsJson) as Record<string, SkillLevelStatus>
                  );
                } catch {
                  // Ignore malformed saved levels
                }
              }
              if (existingEvidence.projectRubricLevel) {
                setRubricLevel(existingEvidence.projectRubricLevel);
              }
              setAssistanceLevel(existingEvidence.assistanceLevel);
              setFacilitatorNote(existingEvidence.facilitatorNote ?? '');
              setHelpRequestedCount(existingEvidence.helpRequestedCount ?? 0);
              setExplanationFormat(existingEvidence.explanationFormat);
              setWrittenExplanation(existingEvidence.writtenExplanation ?? '');
              setOfflineFallbackOpen(Boolean(existingEvidence.offlineFallbackUsed));
            }
            const existingFeedback = await sessionStorage.getFeedback(restored.sessionId);
            if (existingFeedback) {
              setFeedbackHandled(existingFeedback.skipped ? 'skipped' : 'submitted');
              if (existingFeedback.responsesJson) {
                try {
                  setFeedbackResponses(JSON.parse(existingFeedback.responsesJson) as Record<string, number>);
                } catch {
                  // Ignore malformed feedback responses
                }
              }
            }
            if (restored.state !== 'session_started') {
              setResumedNotice(true);
              await logLessonEvent({
                eventName: 'SESSION.RESUMED',
                sessionId: restored.sessionId,
                learnerId: restored.learnerId,
                cohortId: restored.cohortId,
                projectId: restored.selectedProjectId,
                stage: restored.stage,
                result: 'ok',
              });
            }
          }
        }
      } catch {
        // Non-blocking fallback
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };

    bootstrap();
    const handleOnline = () => {
      void syncPendingEvents({ ignoreBackoff: true });
    };
    window.addEventListener('online', handleOnline);
    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const effectiveProject: ProjectId = selectedProject ?? activeSession?.selectedProjectId ?? 'P01';

  const persistWorkingDraft = useCallback(
    async (gridToPersist: PixelGrid) => {
      if (!activeSession) return;
      setSaveUiStatus('saving');
      try {
        const record = buildProjectAssetRecord({
          sessionId: activeSession.sessionId,
          learnerId: activeSession.learnerId,
          projectId: activeSession.selectedProjectId ?? effectiveProject,
          grid: gridToPersist,
          exportedSizes,
          saved: assetExplicitlySaved,
          existingCreatedAt: assetCreatedAt,
        });
        await sessionStorage.saveProjectAsset(record);
        setAssetCreatedAt(record.created_at);
        setSaveErrorMessage(null);
        setSaveUiStatus(assetExplicitlySaved ? 'saved' : 'autosaved');
        setPixelEditorState((prev) => ({ ...prev, dirty: false }));
      } catch (err) {
        setSaveUiStatus('error');
        setSaveErrorMessage(
          err instanceof Error && err.message ? `${t.s05SaveFailedMessage} (${err.message})` : t.s05SaveFailedMessage
        );
        await logLessonEvent({
          eventName: 'icon_save_failed',
          sessionId: activeSession.sessionId,
          learnerId: activeSession.learnerId,
          cohortId: activeSession.cohortId,
          projectId: activeSession.selectedProjectId ?? effectiveProject,
          stage: activeSession.stage,
          result: 'save_error',
        });
      }
    },
    [activeSession, assetCreatedAt, assetExplicitlySaved, effectiveProject, exportedSizes, t.s05SaveFailedMessage]
  );

  const { flushNow: flushPixelDraft } = usePixelAutosaveController({
    grid: pixelEditorState.grid,
    dirty: pixelEditorState.dirty,
    active: activeSession?.state === 'icon',
    onPersistDraft: persistWorkingDraft,
    debounceMs: 250,
  });

  const emitEvent = async (
    session: LearnerSessionRecord,
    eventName: TaxonomyEventName,
    stageOverride?: LessonStage,
    result?: EventResultCode,
    projectOverride?: ProjectId | null,
    source?: EventSource
  ) => {
    await logLessonEvent({
      eventName,
      sessionId: session.sessionId,
      learnerId: session.learnerId,
      cohortId: session.cohortId,
      projectId: projectOverride !== undefined ? projectOverride : session.selectedProjectId,
      stage: stageOverride ?? session.stage,
      source,
      result,
      deviceType: session.deviceType ?? detectCoarseDeviceType(),
    });
  };

  const persistTransition = async (
    nextState: ActiveLessonState,
    overrides?: Partial<Pick<LearnerSessionRecord, 'selectedProjectId' | 'stage'>>
  ): Promise<LearnerSessionRecord | null> => {
    if (!activeSession) return null;
    const snap = transitionSessionState(
      { state: activeSession.state, previousState: activeSession.previousState },
      nextState
    );
    const updated: LearnerSessionRecord = {
      ...activeSession,
      state: snap.state,
      previousState: snap.previousState,
      stage: overrides?.stage ?? stateToStage(snap.state, snap.previousState),
      selectedProjectId: overrides?.selectedProjectId ?? activeSession.selectedProjectId,
      language,
      reducedMotion,
      updatedAtIso: new Date().toISOString(),
    };
    setActiveSession(updated);
    await sessionStorage.saveSession(updated);
    return updated;
  };

  const handleSelectRosterCard = (entry: IdentityMappingRecord) => {
    setPendingCandidate(entry);
    setS01Error(null);
  };

  const handleConfirmIdentityYes = async () => {
    if (!pendingCandidate) return;
    const nowIso = new Date().toISOString();
    const cohortId = pendingCandidate.cohortId.toUpperCase();
    const learnerId = pendingCandidate.learnerId;
    const sessionId = `SES-${cohortId}-${pendingCandidate.seatLabel.toUpperCase()}`;

    const newSession: LearnerSessionRecord = {
      sessionId,
      learnerId,
      cohortId,
      state: 'mission',
      previousState: 'session_started',
      stage: 'S02',
      language,
      reducedMotion,
      deviceType: detectCoarseDeviceType(),
      appVersion: APP_VERSION,
      selectedProjectId: null,
      isIllustrativeDemo: pendingCandidate.isFakeSeed || cohortId === 'ADDIS-DEMO',
      startedAtIso: nowIso,
      updatedAtIso: nowIso,
    };

    await sessionStorage.upsertCohort({
      cohortId,
      label: cohortId === 'ADDIS-DEMO' ? 'Demo Cohort (Fake Seed)' : cohortId,
      isIllustrativeDemo: newSession.isIllustrativeDemo,
      createdAtIso: nowIso,
    });
    await sessionStorage.upsertLearner({
      learnerId,
      cohortId,
      seatToken: pendingCandidate.seatLabel,
      createdAtIso: nowIso,
    });
    await sessionStorage.saveSession(newSession);
    window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, sessionId);
    setActiveSession(newSession);
    setSelectedProject(null);
    setProjectPickedInS03(false);
    setPendingCandidate(null);
    setResumedNotice(false);

    await emitEvent(newSession, 'IDENTITY.ROSTER_SELECTED', 'S01', 'ok');
    await emitEvent(newSession, 'IDENTITY.CONFIRMED', 'S01', 'ok');
    await emitEvent(newSession, 'SESSION.STARTED', 'S01', 'ok');
  };

  const handleConfirmIdentityNo = async () => {
    if (pendingCandidate) {
      await logLessonEvent({
        eventName: 'IDENTITY.REJECTED_NOT_ME',
        sessionId: `SES-DECLINED-${pendingCandidate.cohortId}`,
        learnerId: pendingCandidate.learnerId,
        cohortId: pendingCandidate.cohortId,
        stage: 'S01',
        result: 'cancelled',
      });
    }
    setPendingCandidate(null);
  };

  const handleManualSeatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = SessionEntrySchema.safeParse({ cohortId: manualCohort, seatToken: manualSeat });
    if (!parsed.success) {
      setS01Error(t.s01ValidationError);
      return;
    }
    setS01Error(null);
    const cohortId = parsed.data.cohortId.toUpperCase();
    const learnerId = derivePseudonymousLearnerId(cohortId, parsed.data.seatToken);
    const sessionId = `SES-${cohortId}-${parsed.data.seatToken.toUpperCase()}`;
    const nowIso = new Date().toISOString();

    const newSession: LearnerSessionRecord = {
      sessionId,
      learnerId,
      cohortId,
      state: 'mission',
      previousState: 'session_started',
      stage: 'S02',
      language,
      reducedMotion,
      deviceType: detectCoarseDeviceType(),
      appVersion: APP_VERSION,
      selectedProjectId: null,
      isIllustrativeDemo: cohortId === 'ADDIS-DEMO',
      startedAtIso: nowIso,
      updatedAtIso: nowIso,
    };

    await sessionStorage.upsertCohort({
      cohortId,
      label: cohortId,
      isIllustrativeDemo: newSession.isIllustrativeDemo,
      createdAtIso: nowIso,
    });
    await sessionStorage.upsertLearner({
      learnerId,
      cohortId,
      seatToken: parsed.data.seatToken,
      createdAtIso: nowIso,
    });
    await sessionStorage.saveSession(newSession);
    window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, sessionId);
    setActiveSession(newSession);
    setSelectedProject(null);
    setProjectPickedInS03(false);
    setResumedNotice(false);

    await emitEvent(newSession, 'IDENTITY.CONFIRMED', 'S01', 'ok');
    await emitEvent(newSession, 'SESSION.STARTED', 'S01', 'ok');
  };

  const handleSwitchSeat = () => {
    window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    setActiveSession(null);
    setPendingCandidate(null);
    setResumedNotice(false);
    setSelectedProject(null);
    setProjectPickedInS03(false);
    setPixelEditorState(createEditorState(createEmptyGrid()));
    setStudioSubStep('edit');
    setSaveUiStatus('idle');
    setSaveErrorMessage(null);
    setAssetCreatedAt(undefined);
    setAssetExplicitlySaved(false);
    setExportedSizes([]);
    editStartedEmittedRef.current = false;
    setOfflineFallbackOpen(false);
    setIconDownloadedToComputer(false);
    setBuildingSubStep('kit');
    setSelfProgress({});
    setSkillsLevels({});
    setRubricLevel('not_assessed');
    setAssistanceLevel('none');
    setFacilitatorNote('');
    setHelpRequestedCount(0);
    setExplanationFormat(undefined);
    setWrittenExplanation('');
    setFeedbackResponses({});
    setFeedbackHandled('pending');
  };

  const handlePixelEditorChange = (nextState: PixelEditorState, reason: PixelEditReason) => {
    setPixelEditorState(nextState);
    setSaveUiStatus('idle');
    if (countPaintedPixels(nextState.grid) >= MINIMUM_PAINTED_PIXELS) {
      setS05Error(null);
    }
    if (
      activeSession &&
      !editStartedEmittedRef.current &&
      (reason === 'paint' || reason === 'erase' || reason === 'reset' || reason === 'starter')
    ) {
      editStartedEmittedRef.current = true;
      void emitEvent(activeSession, 'icon_edit_started', 'S05', 'ok', effectiveProject);
    }
  };

  const handleExplicitIconSave = async (stage: 'S05' | 'S06') => {
    if (!activeSession) return;
    setSaveUiStatus('saving');
    setSaveErrorMessage(null);
    await emitEvent(activeSession, 'icon_save_started', stage, 'ok', effectiveProject);
    try {
      const record = buildProjectAssetRecord({
        sessionId: activeSession.sessionId,
        learnerId: activeSession.learnerId,
        projectId: effectiveProject,
        grid: pixelEditorState.grid,
        exportedSizes,
        saved: true,
        existingCreatedAt: assetCreatedAt,
      });
      await sessionStorage.saveProjectAsset(record);
      setAssetCreatedAt(record.created_at);
      setAssetExplicitlySaved(true);
      setSaveUiStatus('saved');
      setPixelEditorState((prev) => ({ ...prev, dirty: false }));
      await emitEvent(activeSession, 'icon_save_succeeded', stage, 'ok', effectiveProject);
    } catch (err) {
      setSaveUiStatus('error');
      setSaveErrorMessage(
        err instanceof Error && err.message ? `${t.s05SaveFailedMessage} (${err.message})` : t.s05SaveFailedMessage
      );
      await emitEvent(activeSession, 'icon_save_failed', stage, 'save_error', effectiveProject);
    }
  };

  const handleOpenPixelStudio = async () => {
    if (!activeSession) return;
    const chosenId = selectedProject ?? activeSession.selectedProjectId;
    if (!chosenId) return;
    let initialGrid = pixelEditorState.grid;
    if (countPaintedPixels(initialGrid) === 0) {
      initialGrid = projectCatalog[chosenId].starterSketch.map((r) => [...r]);
      setPixelEditorState(createEditorState(initialGrid));
    }
    editStartedEmittedRef.current = false;
    setSaveErrorMessage(null);
    try {
      const nowIso = new Date().toISOString();
      await sessionStorage.saveStudentProject({
        id: activeSession.sessionId,
        sessionId: activeSession.sessionId,
        learnerId: activeSession.learnerId,
        projectId: chosenId,
        confirmedAtIso: nowIso,
      });
      const record = buildProjectAssetRecord({
        sessionId: activeSession.sessionId,
        learnerId: activeSession.learnerId,
        projectId: chosenId,
        grid: initialGrid,
        exportedSizes,
        saved: assetExplicitlySaved,
        existingCreatedAt: assetCreatedAt,
      });
      await sessionStorage.saveProjectAsset(record);
      setAssetCreatedAt(record.created_at);
    } catch {
      // Surface save failure cleanly on S05 without blocking editor open
      setSaveUiStatus('error');
      setSaveErrorMessage(t.s05SaveFailedMessage);
    }
    const updated = await persistTransition('icon', { selectedProjectId: chosenId, stage: 'S05' });
    setStudioSubStep('edit');
    if (updated) {
      await emitEvent(updated, 'PROJECT_SELECTION.CONFIRMED', 'S04', 'ok', chosenId);
      await emitEvent(updated, 'icon_editor_opened', 'S05', 'ok', chosenId);
    }
  };

  const handleDownloadPng = async (size: 128 | 96) => {
    if (!activeSession) return;
    const exported = exportPixelGridPng(pixelEditorState.grid, size);
    triggerLocalFileDownload(exported.dataUrl, `gursha-${effectiveProject}-icon-${size}.png`);
    const nextSizes = exportedSizes.includes(size) ? exportedSizes : [...exportedSizes, size];
    setExportedSizes(nextSizes);
    try {
      const record = buildProjectAssetRecord({
        sessionId: activeSession.sessionId,
        learnerId: activeSession.learnerId,
        projectId: effectiveProject,
        grid: pixelEditorState.grid,
        exportedSizes: nextSizes,
        saved: true,
        targetSizePx: size,
        existingCreatedAt: assetCreatedAt,
      });
      await sessionStorage.saveProjectAsset(record);
      setAssetCreatedAt(record.created_at);
      setAssetExplicitlySaved(true);
      setSaveUiStatus('saved');
      await emitEvent(
        activeSession,
        'icon_export_succeeded',
        'S06',
        size === 128 ? 'png_128' : 'png_96',
        effectiveProject
      );
    } catch (err) {
      setSaveUiStatus('error');
      setSaveErrorMessage(
        err instanceof Error && err.message ? `${t.s05SaveFailedMessage} (${err.message})` : t.s05SaveFailedMessage
      );
      await emitEvent(activeSession, 'icon_save_failed', 'S06', 'save_error', effectiveProject);
    }
  };

  const handleSaveIconToComputer = async () => {
    if (!activeSession) return;
    const filename = getPredictableIconFilename(effectiveProject, 128);
    const exported = exportPixelGridPng(pixelEditorState.grid, 128);
    triggerLocalFileDownload(exported.dataUrl, filename);
    const nextSizes: ExportIconSizePx[] = exportedSizes.includes(128) ? exportedSizes : [...exportedSizes, 128];
    setExportedSizes(nextSizes);
    setIconDownloadedToComputer(true);
    try {
      const record = buildProjectAssetRecord({
        sessionId: activeSession.sessionId,
        learnerId: activeSession.learnerId,
        projectId: effectiveProject,
        grid: pixelEditorState.grid,
        exportedSizes: nextSizes,
        saved: true,
        targetSizePx: 128,
        existingCreatedAt: assetCreatedAt,
      });
      await sessionStorage.saveProjectAsset(record);
      setAssetCreatedAt(record.created_at);
      setAssetExplicitlySaved(true);
      setSaveUiStatus('saved');
      await emitEvent(activeSession, 'icon_export_succeeded', 'S07', 'png_128', effectiveProject);
    } catch {
      await emitEvent(activeSession, 'icon_save_failed', 'S07', 'save_error', effectiveProject);
    }
  };

  const handleDownloadOfflineKit = async (stage: 'S07' | 'S08') => {
    if (!activeSession) return;
    const html = generateOfflineTaskCardsHtml(effectiveProject);
    triggerTextFileDownload(html, `gursha-${effectiveProject.toLowerCase()}-offline-kit.html`, 'text/html');
    await emitEvent(activeSession, 'offline_kit_downloaded', stage, 'fallback', effectiveProject);
  };

  const handleToggleSelfProgress = async (itemId: string) => {
    if (!activeSession) return;
    const nextValue = !selfProgress[itemId];
    const nextProgress = {
      ...selfProgress,
      [itemId]: nextValue,
    };
    setSelfProgress(nextProgress);
    const updated: LearnerSessionRecord = {
      ...activeSession,
      selfProgressJson: JSON.stringify(nextProgress),
      stage: 'S09',
      updatedAtIso: new Date().toISOString(),
    };
    setActiveSession(updated);
    await sessionStorage.saveSession(updated);
    await emitEvent(updated, 'lesson_progress_updated', 'S09', 'ok', effectiveProject, 'self-report');

    // D003: Milestone events emitted cleanly via explicit student self-report tick only (never system-inferred)
    if (nextValue) {
      if (itemId === 'screen_designed') {
        await emitEvent(updated, 'component_placed', 'S09', 'ok', effectiveProject, 'self-report');
      } else if (itemId === 'button_click_tested') {
        await emitEvent(updated, 'event_configured', 'S09', 'ok', effectiveProject, 'self-report');
        await emitEvent(updated, 'test_completed', 'S09', 'ok', effectiveProject, 'self-report');
      } else if (itemId === 'debug_checked') {
        await emitEvent(updated, 'error_corrected', 'S09', 'ok', effectiveProject, 'self-report');
      }
    }
  };

  const handleRecordAssistance = async (level: 'none' | 'prompted' | 'guided') => {
    if (!activeSession) return;
    setAssistanceLevel(level);
    const resultCode: EventResultCode = level === 'none' ? 'independent' : level;
    await emitEvent(
      activeSession,
      'facilitator_assistance_recorded',
      'S10',
      resultCode,
      effectiveProject,
      'facilitator'
    );
  };

  const handleRecordHelpRequest = async () => {
    if (!activeSession) return;
    setHelpRequestedCount((prev) => prev + 1);
    await emitEvent(activeSession, 'help_requested', 'S10', 'ok', effectiveProject, 'facilitator');
  };

  const handleSaveExplanation = async (format: ExplanationFormat, writtenNote: string) => {
    if (!activeSession) return;
    setExplanationFormat(format);
    setWrittenExplanation(writtenNote);

    await sessionStorage.saveLearningEvidence({
      evidenceId: activeSession.sessionId,
      sessionId: activeSession.sessionId,
      learnerId: activeSession.learnerId,
      skillStatusesJson: JSON.stringify({}),
      sevenSkillsLevelsJson: JSON.stringify(skillsLevels),
      projectRubricLevel: rubricLevel,
      assistanceLevel,
      offlineFallbackUsed: offlineFallbackOpen,
      facilitatorNote,
      helpRequestedCount,
      explanationFormat: format,
      writtenExplanation: format === 'write_it' ? writtenNote : undefined,
      verifiedByFacilitator: false,
      verifiedAtIso: new Date().toISOString(),
    });

    if (format === 'skipped') {
      await emitEvent(
        activeSession,
        'student_explanation_skipped',
        'S10',
        'skipped',
        effectiveProject,
        'self-report'
      );
    } else {
      await emitEvent(
        activeSession,
        'student_explanation_recorded',
        'S10',
        format,
        effectiveProject,
        'self-report'
      );
    }
  };

  const handleSaveExperienceFeedback = async (skip: boolean, responses: Record<string, number>) => {
    if (!activeSession) return;
    setFeedbackResponses(responses);
    await sessionStorage.saveFeedback({
      feedbackId: `${activeSession.sessionId}-fb`,
      sessionId: activeSession.sessionId,
      learnerId: activeSession.learnerId,
      responsesJson: skip ? undefined : JSON.stringify(responses),
      skipped: skip,
      createdAtIso: new Date().toISOString(),
    });
    setFeedbackHandled(skip ? 'skipped' : 'submitted');
    await emitEvent(
      activeSession,
      skip ? 'experience_feedback_skipped' : 'experience_feedback_submitted',
      'S10',
      skip ? 'skipped' : 'ok',
      effectiveProject,
      'self-report'
    );
  };

  const handleCompleteS10Session = async (payload: FacilitatorCheckPayload) => {
    if (!activeSession) return;
    setSkillsLevels(payload.sevenSkillsLevels);
    setRubricLevel(payload.projectRubricLevel);
    setAssistanceLevel(payload.assistanceLevel);
    setFacilitatorNote(payload.facilitatorNote);
    setHelpRequestedCount(payload.helpRequestedCount);

    await sessionStorage.saveLearningEvidence({
      evidenceId: activeSession.sessionId,
      sessionId: activeSession.sessionId,
      learnerId: activeSession.learnerId,
      skillStatusesJson: JSON.stringify(payload.sevenSkillsLevels),
      sevenSkillsLevelsJson: JSON.stringify(payload.sevenSkillsLevels),
      projectRubricLevel: payload.projectRubricLevel,
      assistanceLevel: payload.assistanceLevel,
      offlineFallbackUsed: offlineFallbackOpen,
      facilitatorNote: payload.facilitatorNote.trim() ? payload.facilitatorNote.trim() : undefined,
      helpRequestedCount: payload.helpRequestedCount,
      explanationFormat,
      writtenExplanation: explanationFormat === 'write_it' ? writtenExplanation : undefined,
      verifiedByFacilitator: payload.verifiedByFacilitator,
      verifiedAtIso: new Date().toISOString(),
    });

    if (payload.verifiedByFacilitator) {
      for (const skill of SEVEN_OBSERVABLE_SKILLS) {
        if (!skill.milestoneEvent) continue;
        const status = payload.sevenSkillsLevels[skill.id];
        if (status === 'seen_with_support' || status === 'seen_independently') {
          await emitEvent(
            activeSession,
            skill.milestoneEvent,
            'S10',
            status === 'seen_with_support' ? 'prompted' : 'ok',
            effectiveProject,
            'facilitator'
          );
        }
      }
      const rubricResult: EventResultCode | undefined =
        payload.projectRubricLevel === 'level1'
          ? 'level_1'
          : payload.projectRubricLevel === 'level2'
            ? 'level_2'
            : payload.projectRubricLevel === 'level3'
              ? 'level_3'
              : 'ok';
      await emitEvent(
        activeSession,
        'SESSION.FACILITATOR_VERIFIED',
        'S10',
        rubricResult,
        effectiveProject,
        'facilitator'
      );
    }

    const completed = await persistTransition('completed', { stage: 'S10' });
    if (completed) {
      await emitEvent(
        completed,
        'SESSION.COMPLETED',
        'S10',
        'ok',
        effectiveProject,
        payload.verifiedByFacilitator ? 'facilitator' : 'system'
      );
    }
  };

  const handleExportSessionEvents = async (format: 'json' | 'csv') => {
    if (!activeSession) return;
    const events = await sessionStorage.listEvents(activeSession.sessionId);
    if (format === 'json') {
      triggerTextFileDownload(
        exportEventsToJson(events),
        `${activeSession.sessionId}-events.json`,
        'application/json'
      );
    } else {
      triggerTextFileDownload(exportEventsToCsv(events), `${activeSession.sessionId}-events.csv`, 'text/csv');
    }
  };

  const currentStepIdx = activeSession
    ? activeSession.state === 'project_selection' && projectPickedInS03
      ? 3
      : activeSession.state === 'icon' && studioSubStep === 'preview'
        ? 5
        : stateToStepIndex(activeSession.state, activeSession.previousState)
    : 0;

  const currentState: SessionState = activeSession?.state ?? 'session_started';
  const activeCatalogItem = projectCatalog[effectiveProject];
  const hasFakeSeedRows = cohortFilter === 'ADDIS-DEMO' || roster.some((r) => r.isFakeSeed);

  if (initializing) {
    return (
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <div className="rounded-[14px] border border-[#CBD5E1] bg-white p-8 text-base text-[#334155]">
          Loading local lesson session…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      {language === 'am' && (
        <div className="rounded-[10px] border border-[#CBD5E1] bg-[#EEF2F6] px-4 py-2 text-xs font-semibold text-[#334155]">
          Amharic Ge&apos;ez translation notice: {AMHARIC_REVIEW_STATUS}
        </div>
      )}

      {/* Session Header Bar when signed into a seat */}
      {activeSession && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#CBD5E1] bg-white px-4 py-3">
          <div className="space-y-0.5">
            <p className="font-mono text-xs font-semibold text-[#1E40AF]" data-testid="active-learner-id">
              {activeSession.learnerId} · {activeSession.cohortId} · Stage {activeSession.stage}
            </p>
            <p className="text-xs text-[#475569]">
              {activeSession.isIllustrativeDemo
                ? 'ILLUSTRATIVE DEMO SEAT — Zero real PII stored in session or event tables.'
                : 'Pseudonymous classroom session — Zero real names stored in session or event tables.'}
            </p>
          </div>
          <Button variant="ghost" onClick={handleSwitchSeat}>
            {t.s01StartFreshButton}
          </Button>
        </div>
      )}

      {resumedNotice && activeSession && activeSession.state !== 'completed' && (
        <div
          role="status"
          data-testid="resume-banner"
          className="rounded-[12px] border border-[#047857] bg-[#ECFDF5] px-4 py-3 text-sm font-semibold text-[#065F46]"
        >
          {t.s01ResumeBanner} (Restored to state: <span className="font-mono">{activeSession.state}</span>)
        </div>
      )}

      <ProgressIndicator steps={t.stepLabels} currentStepIndex={currentStepIdx} />

      {/* S01: Student Identity via Isolated Roster + Explicit Confirmation */}
      {!activeSession && (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{t.s01Title}</h1>
            <p className="mt-2 text-base text-[#334155]">{t.s01Subtitle}</p>
            <p className="mt-1 text-sm font-medium text-[#475569]">{t.s01PrivacyNote}</p>
          </div>

          {hasFakeSeedRows && (
            <div className="rounded-[12px] border border-[#B45309] bg-[#FFFBEB] px-4 py-3 text-sm font-semibold text-[#92400E]">
              {t.s01FakeRosterNotice}
            </div>
          )}

          {/* Confirmation Screen ("Yes, that is me" / "No, that's not me") */}
          {pendingCandidate ? (
            <div
              data-testid="identity-confirm-panel"
              className="rounded-[12px] border-2 border-[#1E40AF] bg-[#EFF6FF] p-6 space-y-4"
            >
              <h2 className="text-xl font-bold text-[#0F172A]">{t.s01ConfirmHeading}</h2>
              <p className="text-base text-[#0F172A]">
                Are you <strong>{pendingCandidate.displayName}</strong> at{' '}
                <span className="font-mono font-bold">{pendingCandidate.seatLabel}</span> (Cohort{' '}
                <span className="font-mono">{pendingCandidate.cohortId}</span>)?
              </p>
              <p className="text-xs text-[#475569]">
                Your name stays only on this classroom station. Events only record{' '}
                <span className="font-mono">{pendingCandidate.learnerId}</span>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="primary" onClick={handleConfirmIdentityYes} data-testid="confirm-yes-btn">
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{t.s01ConfirmYes}</span>
                </Button>
                <Button variant="secondary" onClick={handleConfirmIdentityNo} data-testid="confirm-no-btn">
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  <span>{t.s01ConfirmNotMe}</span>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-[#0F172A]">{t.s01RosterHeading}</h2>
                <label className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <span>{t.s01CohortLabel}:</span>
                  <select
                    value={cohortFilter}
                    onChange={async (e) => {
                      const next = e.target.value;
                      setCohortFilter(next);
                      await loadRosterData(next);
                    }}
                    className="min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-sm font-mono text-[#0F172A]"
                  >
                    {availableCohorts.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {roster.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {roster.map((entry) => (
                    <button
                      key={entry.learnerId}
                      type="button"
                      onClick={() => handleSelectRosterCard(entry)}
                      data-testid={`roster-card-${entry.seatLabel}`}
                      className="flex items-center justify-between rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-left hover:border-[#1E40AF] hover:bg-[#EFF6FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer min-h-[60px]"
                    >
                      <div>
                        <p className="text-base font-bold text-[#0F172A]">{entry.displayName}</p>
                        <p className="font-mono text-xs text-[#475569]">
                          {entry.seatLabel} · {entry.cohortId}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#1E40AF] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#475569]">
                  No preloaded roster for {cohortFilter}. Use pseudonymous seat entry below or prepare roster in Facilitator Mode.
                </p>
              )}

              {/* Fallback Pseudonymous Seat Entry */}
              <form
                onSubmit={handleManualSeatSubmit}
                className="pt-6 border-t border-[#EEF2F6] space-y-4 max-w-xl"
              >
                <h3 className="text-sm font-bold text-[#334155]">
                  Or enter a pseudonymous Cohort + Seat Token directly
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm font-semibold text-[#0F172A]">
                    {t.s01CohortLabel}
                    <input
                      type="text"
                      value={manualCohort}
                      onChange={(e) => setManualCohort(e.target.value)}
                      className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-base font-mono text-[#0F172A]"
                    />
                  </label>
                  <label className="block text-sm font-semibold text-[#0F172A]">
                    {t.s01SeatLabel}
                    <input
                      type="text"
                      placeholder="Seat-05"
                      value={manualSeat}
                      onChange={(e) => setManualSeat(e.target.value)}
                      className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-base font-mono text-[#0F172A]"
                    />
                  </label>
                </div>
                {s01Error && (
                  <ErrorMessage severity="error" title="Seat Entry Check" message={s01Error} />
                )}
                <Button type="submit" variant="secondary">
                  <span>{t.s01StartButton}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            </>
          )}
        </section>
      )}

      {/* S02: Mission Introduction */}
      {activeSession && currentState === 'mission' && (
        <MissionIntroStep
          onMissionStarted={() => {
            void emitEvent(activeSession, 'mission_started', 'S02', 'beat_1');
          }}
          onBeatViewed={(beatNumber) => {
            void emitEvent(
              activeSession,
              'INTRODUCTION.BEAT_VIEWED',
              'S02',
              beatNumber === 1 ? 'beat_1' : beatNumber === 2 ? 'beat_2' : 'beat_3'
            );
          }}
          onMissionCompleted={async () => {
            const next = await persistTransition('project_selection', { stage: 'S03' });
            if (next) {
              await emitEvent(next, 'mission_completed', 'S02', 'beat_3');
            }
          }}
          onMissionSkipped={async () => {
            const next = await persistTransition('project_selection', { stage: 'S03' });
            if (next) {
              await emitEvent(next, 'mission_skipped', 'S02', 'skipped');
            }
          }}
        />
      )}

      {/* S03: Project Selection */}
      {activeSession && currentState === 'project_selection' && !projectPickedInS03 && (
        <ProjectSelectionStep
          selectedProjectId={selectedProject}
          onCardsViewed={(projectIds) => {
            void (async () => {
              for (const pid of projectIds) {
                await emitEvent(activeSession, 'project_card_viewed', 'S03', 'ok', pid);
              }
            })();
          }}
          onSelectProject={async (picked) => {
            const previousChoice = activeSession.selectedProjectId;
            const isChangeOfMind = previousChoice !== null && previousChoice !== picked;
            setSelectedProject(picked);
            setProjectPickedInS03(true);
            const updated: LearnerSessionRecord = {
              ...activeSession,
              selectedProjectId: picked,
              stage: 'S04',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(
              updated,
              isChangeOfMind ? 'project_selection_changed' : 'project_selected',
              'S03',
              'ok',
              picked
            );
          }}
          onBackToMission={() => {
            void emitEvent(activeSession, 'navigation_reversed', 'S03', 'ok', effectiveProject);
            void persistTransition('mission', { stage: 'S02' });
          }}
        />
      )}

      {/* S04: Project Confirmation */}
      {activeSession && currentState === 'project_selection' && projectPickedInS03 && (
        <ProjectConfirmationStep
          projectId={effectiveProject}
          onConfirm={() => {
            void handleOpenPixelStudio();
          }}
          onChangeChoice={async () => {
            setProjectPickedInS03(false);
            const updated: LearnerSessionRecord = {
              ...activeSession,
              stage: 'S03',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(updated, 'navigation_reversed', 'S04', 'ok', effectiveProject);
          }}
        />
      )}

      {/* S05: Pixel Icon Studio (HTML5 Canvas Editor + Debounced Autosave + Retry Recovery) */}
      {activeSession && currentState === 'icon' && studioSubStep === 'edit' && (
        <PixelEditorStep
          projectId={effectiveProject}
          editorState={pixelEditorState}
          onEditorStateChange={handlePixelEditorChange}
          onExplicitSave={() => {
            void handleExplicitIconSave('S05');
          }}
          onRetrySave={() => {
            void handleExplicitIconSave('S05');
          }}
          onPreview={async () => {
            if (countPaintedPixels(pixelEditorState.grid) < MINIMUM_PAINTED_PIXELS) {
              setS05Error(t.s05EmptyWarning);
              return;
            }
            setS05Error(null);
            await flushPixelDraft();
            setStudioSubStep('preview');
            const updated: LearnerSessionRecord = {
              ...activeSession,
              stage: 'S06',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(updated, 'icon_previewed', 'S06', 'ok', effectiveProject);
          }}
          onBackToConfirmation={async () => {
            await flushPixelDraft();
            await emitEvent(activeSession, 'navigation_reversed', 'S05', 'ok', effectiveProject);
            setProjectPickedInS03(true);
            void persistTransition('project_selection', { stage: 'S04' });
          }}
          saveStatus={saveUiStatus}
          warningMessage={s05Error}
          saveErrorMessage={saveErrorMessage}
          onLoadStarterFromWarning={() => {
            const starter = activeCatalogItem.starterSketch.map((r) => [...r]);
            handlePixelEditorChange(
              {
                grid: starter,
                undoStack: [...pixelEditorState.undoStack, pixelEditorState.grid],
                redoStack: [],
                dirty: true,
              },
              'starter'
            );
          }}
        />
      )}

      {/* S06: Multi-Size Icon Preview, Save Confirmation & 128x128 PNG Export */}
      {activeSession && currentState === 'icon' && studioSubStep === 'preview' && (
        <PixelPreviewStep
          projectId={effectiveProject}
          grid={pixelEditorState.grid}
          exportedSizes={exportedSizes}
          saveStatus={saveUiStatus}
          saveErrorMessage={saveErrorMessage}
          onLooksGoodSave={() => {
            void handleExplicitIconSave('S06');
          }}
          onRetrySave={() => {
            void handleExplicitIconSave('S06');
          }}
          onKeepEditing={async () => {
            setStudioSubStep('edit');
            const updated: LearnerSessionRecord = {
              ...activeSession,
              stage: 'S05',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(updated, 'navigation_reversed', 'S06', 'ok', effectiveProject);
          }}
          onExportPng={(size) => {
            void handleDownloadPng(size);
          }}
          onContinueHandoff={async () => {
            const next = await persistTransition('handoff', { stage: 'S07' });
            if (next) {
              await emitEvent(next, 'APP_INVENTOR.HANDOFF_VIEWED', 'S07', 'ok');
            }
          }}
        />
      )}

      {/* S07: App Inventor Handoff (Predictable PNG Download, Import Guide, Connectivity Check, Offline Fallback) */}
      {activeSession && currentState === 'handoff' && (
        <AppInventorHandoffStep
          projectId={effectiveProject}
          grid={pixelEditorState.grid}
          iconDownloadFilename={getPredictableIconFilename(effectiveProject, 128)}
          iconSavedNotice={iconDownloadedToComputer}
          onSaveIconToComputer={() => {
            void handleSaveIconToComputer();
          }}
          onLaunchStarted={() => {
            void emitEvent(activeSession, 'app_inventor_launch_started', 'S07', 'ok', effectiveProject);
          }}
          onLaunchSucceeded={async () => {
            await emitEvent(activeSession, 'app_inventor_launch_succeeded', 'S07', 'ok', effectiveProject);
            setOfflineFallbackOpen(false);
            setBuildingSubStep('kit');
            const next = await persistTransition('building', { stage: 'S08' });
            if (next) {
              await emitEvent(next, 'APP_INVENTOR.BUILDING_STARTED', 'S08', 'ok', effectiveProject);
            }
          }}
          onLaunchFailed={(reason) => {
            setOfflineFallbackOpen(true);
            const resultCode: EventResultCode =
              reason === 'navigator_offline' ? 'offline' : 'unreachable';
            void emitEvent(activeSession, 'app_inventor_launch_failed', 'S07', resultCode, effectiveProject);
          }}
          onDownloadOfflineKit={() => {
            void handleDownloadOfflineKit('S07');
          }}
          onContinueOfflineKit={async () => {
            setOfflineFallbackOpen(true);
            await emitEvent(activeSession, 'APP_INVENTOR.OFFLINE_FALLBACK_OPENED', 'S07', 'fallback', effectiveProject);
            setBuildingSubStep('kit');
            const next = await persistTransition('building', { stage: 'S08' });
            if (next) {
              await emitEvent(next, 'APP_INVENTOR.BUILDING_STARTED', 'S08', 'fallback', effectiveProject);
            }
          }}
          onBackToPreview={() => {
            setStudioSubStep('preview');
            void emitEvent(activeSession, 'navigation_reversed', 'S07', 'ok', effectiveProject);
            void persistTransition('icon', { stage: 'S06' });
          }}
        />
      )}

      {/* S08: Project Task Cards (From-Blank Kit) */}
      {activeSession && currentState === 'building' && buildingSubStep === 'kit' && (
        <AppInventorBuildKitStep
          projectId={effectiveProject}
          onDownloadOfflineKit={() => {
            void handleDownloadOfflineKit('S08');
          }}
          onBackToHandoff={() => {
            void emitEvent(activeSession, 'navigation_reversed', 'S08', 'ok', effectiveProject);
            void persistTransition('handoff', { stage: 'S07' });
          }}
          onContinueToProgress={async () => {
            setBuildingSubStep('progress');
            const updated: LearnerSessionRecord = {
              ...activeSession,
              stage: 'S09',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(updated, 'SUPPORT.GUIDE_OPENED', 'S09', 'ok', effectiveProject);
          }}
        />
      )}

      {/* S09: Lesson Progress (Calm Self-Checklist, Facilitator Visible) */}
      {activeSession && currentState === 'building' && buildingSubStep === 'progress' && (
        <LessonProgressStep
          projectId={effectiveProject}
          checkedItems={selfProgress}
          onToggleItem={(itemId) => {
            void handleToggleSelfProgress(itemId);
          }}
          onBackToKit={async () => {
            setBuildingSubStep('kit');
            const updated: LearnerSessionRecord = {
              ...activeSession,
              stage: 'S08',
              updatedAtIso: new Date().toISOString(),
            };
            setActiveSession(updated);
            await sessionStorage.saveSession(updated);
            await emitEvent(updated, 'navigation_reversed', 'S09', 'ok', effectiveProject);
          }}
          onReadyForFacilitator={async () => {
            await persistTransition('facilitator_check', { stage: 'S10' });
          }}
        />
      )}

      {/* S10: PIN-Gated Facilitator Check + Optional D004 Sharing + Optional Coded Feedback */}
      {activeSession && currentState === 'facilitator_check' && (
        <FacilitatorCheckStep
          projectId={effectiveProject}
          selfProgress={selfProgress}
          initialSkillsLevels={skillsLevels}
          initialRubricLevel={rubricLevel}
          initialAssistanceLevel={assistanceLevel}
          initialFacilitatorNote={facilitatorNote}
          initialHelpCount={helpRequestedCount}
          initialExplanationFormat={explanationFormat}
          initialWrittenExplanation={writtenExplanation}
          initialFeedbackResponses={feedbackResponses}
          initialFeedbackStatus={feedbackHandled}
          onRecordAssistance={(lvl) => {
            void handleRecordAssistance(lvl);
          }}
          onRecordHelpRequest={() => {
            void handleRecordHelpRequest();
          }}
          onSaveExplanation={(fmt, note) => {
            void handleSaveExplanation(fmt, note);
          }}
          onSaveFeedback={(skip, responses) => {
            void handleSaveExperienceFeedback(skip, responses);
          }}
          onCompleteSession={(payload) => {
            void handleCompleteS10Session(payload);
          }}
          onBackToProgress={() => {
            setBuildingSubStep('progress');
            void emitEvent(activeSession, 'navigation_reversed', 'S10', 'ok', effectiveProject);
            void persistTransition('building', { stage: 'S09' });
          }}
        />
      )}

      {/* Completed Summary */}
      {activeSession && currentState === 'completed' && (
        <section
          className="rounded-[14px] border border-[#047857] bg-white p-6 sm:p-8 space-y-6"
          data-testid="lesson-completed-section"
        >
          <SaveConfirmation
            title={t.completedTitle}
            description={`${t.completedSubtitle} (${activeSession.learnerId} · ${effectiveProject})`}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => handleExportSessionEvents('json')}>
              {t.s06ExportEvents}
            </Button>
            <Button variant="secondary" onClick={() => handleExportSessionEvents('csv')}>
              Export Events (CSV)
            </Button>
            <Button variant="primary" onClick={handleSwitchSeat}>
              Start Next Student (S01)
            </Button>
          </div>
        </section>
      )}
    </main>
  );
};
