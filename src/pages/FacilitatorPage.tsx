import React, { useEffect, useState } from 'react';
import {
  Download,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  UploadCloud,
  UserPlus,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import {
  computeAnalyticsDashboards,
  DASHBOARD_DESIGN_OPPORTUNITY_BANNER,
  extractSegmentFilterOptions,
  SMALL_N_THRESHOLD,
  type DashboardSegmentFilter,
} from '../analytics/sessionSummary';
import { getRetentionPolicyConfig } from '../config/retentionConfig';
import { EXPERIENCE_FEEDBACK_ITEMS, S09_PROGRESS_ITEMS, SEVEN_OBSERVABLE_SKILLS } from '../data/projectKits';
import type { ProjectId } from '../design/tokens';
import type { Language } from '../i18n/translations';
import {
  addRosterEntry,
  ensureFakeDemoRosterSeeded,
  hasLocalFacilitatorPin,
  listRosterForCohort,
  setLocalFacilitatorPin,
  verifyLocalFacilitatorPin,
  type IdentityMappingRecord,
} from '../storage/identityStore';
import {
  deleteLearnerEverywhere,
  exportLearnerPrivacyBundle,
} from '../storage/privacyControls';
import {
  exportEventsToCsv,
  exportEventsToJson,
  sessionStorage,
  type DeviceType,
  type EventRecord,
  type FacilitatorAccessLogRecord,
  type FeedbackRecord,
  type LearnerSessionRecord,
  type LearningEvidenceRecord,
  type PendingSyncRecord,
  type PseudonymousLearnerRecord,
} from '../storage/sessionStore';
import { syncPendingEvents, type SyncRunResult } from '../storage/syncManager';
import { logLessonEvent } from '../storage/eventLogger';
import { triggerTextFileDownload } from '../utils/pixelExport';
import { ACTIVE_SESSION_STORAGE_KEY } from './LessonPage';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';

type DashboardTab = 'funnel' | 'usability' | 'learning' | 'student_voice';

function formatPercent(val: number | null): string {
  if (val === null) return '—';
  return `${Math.round(val * 100)}%`;
}

export const FacilitatorPage: React.FC = () => {
  const { t } = usePreferences();
  const retentionPolicy = getRetentionPolicyConfig();

  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [envPinConfigured, setEnvPinConfigured] = useState<boolean>(false);
  const [localPinExists, setLocalPinExists] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [setupPinInput, setSetupPinInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  // Loaded local store snapshots
  const [sessions, setSessions] = useState<LearnerSessionRecord[]>([]);
  const [learners, setLearners] = useState<PseudonymousLearnerRecord[]>([]);
  const [allEvents, setAllEvents] = useState<EventRecord[]>([]);
  const [allPendingSync, setAllPendingSync] = useState<PendingSyncRecord[]>([]);
  const [allEvidence, setAllEvidence] = useState<LearningEvidenceRecord[]>([]);
  const [allFeedback, setAllFeedback] = useState<FeedbackRecord[]>([]);
  const [accessLogs, setAccessLogs] = useState<FacilitatorAccessLogRecord[]>([]);

  // Dashboard tabs & allowed segmentation filters
  const [activeTab, setActiveTab] = useState<DashboardTab>('funnel');
  const [minN, setMinN] = useState<number>(SMALL_N_THRESHOLD);
  const [filter, setFilter] = useState<DashboardSegmentFilter>({
    projectId: 'all',
    cohortId: 'all',
    appVersion: 'all',
    language: 'all',
    deviceType: 'all',
    sessionDate: 'all',
  });

  // Sync & Retention Feedback
  const [syncResult, setSyncResult] = useState<SyncRunResult | null>(null);
  const [sweepSummary, setSweepSummary] = useState<string | null>(null);

  // Privacy controls (Learner Export & Delete Cascade)
  const [selectedLearnerId, setSelectedLearnerId] = useState<string>('');
  const [confirmDeleteLearnerId, setConfirmDeleteLearnerId] = useState<string | null>(null);
  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);

  // Cohort / Roster Prep
  const [rosterCohort, setRosterCohort] = useState<string>('ADDIS-DEMO');
  const [rosterRows, setRosterRows] = useState<IdentityMappingRecord[]>([]);
  const [newCohortId, setNewCohortId] = useState<string>('ADDIS-G7A');
  const [newSeatLabel, setNewSeatLabel] = useState<string>('Seat-01');
  const [newDisplayName, setNewDisplayName] = useState<string>('');
  const [rosterNotice, setRosterNotice] = useState<string | null>(null);

  const refreshDashboard = async (targetCohort = rosterCohort) => {
    await ensureFakeDemoRosterSeeded();
    const [
      loadedSessions,
      loadedLearners,
      loadedPending,
      loadedEvents,
      loadedEvidence,
      loadedFeedback,
      loadedLogs,
      rows,
    ] = await Promise.all([
      sessionStorage.listSessions(),
      sessionStorage.listLearners(),
      sessionStorage.listAllPendingSync(),
      sessionStorage.listEvents(),
      sessionStorage.listLearningEvidence(),
      sessionStorage.listFeedback(),
      sessionStorage.listFacilitatorAccessLogs(),
      listRosterForCohort(targetCohort),
    ]);
    setSessions(loadedSessions);
    setLearners(loadedLearners);
    setAllPendingSync(loadedPending);
    setAllEvents(loadedEvents);
    setAllEvidence(loadedEvidence);
    setAllFeedback(loadedFeedback);
    setAccessLogs(loadedLogs);
    setRosterRows(rows);
    if (!selectedLearnerId && loadedLearners.length > 0) {
      setSelectedLearnerId(loadedLearners[0].learnerId);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const localExists = await hasLocalFacilitatorPin();
        if (!cancelled) setLocalPinExists(localExists);
        const res = await fetch('/api/facilitator/status');
        if (res.ok) {
          const data = (await res.json()) as { envPinConfigured?: boolean };
          if (!cancelled) setEnvPinConfigured(Boolean(data.envPinConfigured));
        } else if (!cancelled) {
          setEnvPinConfigured(false);
        }
      } catch {
        if (!cancelled) setEnvPinConfigured(false);
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = pinInput.trim();
    if (!trimmed) {
      await sessionStorage.appendFacilitatorAccessLog({
        timestampIso: new Date().toISOString(),
        action: 'unlock_facilitator_dashboard',
        scope: 'station',
        outcome: 'denied',
      });
      setAuthError(t.facilitatorWrongPin);
      return;
    }

    if (envPinConfigured) {
      try {
        const res = await fetch('/api/facilitator/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: trimmed }),
        });
        if (res.ok) {
          await sessionStorage.appendFacilitatorAccessLog({
            timestampIso: new Date().toISOString(),
            action: 'unlock_facilitator_dashboard',
            scope: 'server-pin',
            outcome: 'ok',
          });
          setUnlocked(true);
          setPinInput('');
          await refreshDashboard();
          return;
        }
      } catch {
        // Offline fallback below
      }
    }

    if (localPinExists) {
      const ok = await verifyLocalFacilitatorPin(trimmed);
      if (ok) {
        await sessionStorage.appendFacilitatorAccessLog({
          timestampIso: new Date().toISOString(),
          action: 'unlock_facilitator_dashboard',
          scope: 'local-pin',
          outcome: 'ok',
        });
        setUnlocked(true);
        setPinInput('');
        await refreshDashboard();
        return;
      }
    }

    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: 'unlock_facilitator_dashboard',
      scope: 'station',
      outcome: 'denied',
    });
    setAuthError(t.facilitatorWrongPin);
  };

  const handleSetLocalPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (setupPinInput.trim().length < 4) {
      setAuthError('Station PIN must be at least 4 characters.');
      return;
    }
    await setLocalFacilitatorPin(setupPinInput.trim());
    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: 'unlock_facilitator_dashboard',
      scope: 'local-pin-initialized',
      outcome: 'ok',
    });
    setLocalPinExists(true);
    setSetupPinInput('');
    setUnlocked(true);
    setAuthError(null);
    await refreshDashboard();
  };

  const handleSwitchTab = async (tab: DashboardTab) => {
    setActiveTab(tab);
    const actionMap: Record<
      DashboardTab,
      'view_funnel' | 'view_usability' | 'view_learning' | 'view_student_voice'
    > = {
      funnel: 'view_funnel',
      usability: 'view_usability',
      learning: 'view_learning',
      student_voice: 'view_student_voice',
    };
    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: actionMap[tab],
      scope: filter.cohortId ?? 'all',
      outcome: 'ok',
    });
    setAccessLogs(await sessionStorage.listFacilitatorAccessLogs());
  };

  const handleSyncNow = async () => {
    const res = await syncPendingEvents({ ignoreBackoff: true });
    setSyncResult(res);
    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: 'sync_events',
      scope: `${res.status}:${res.syncedCount}`,
      outcome: res.status === 'failed' ? 'denied' : 'ok',
    });
    await refreshDashboard();
  };

  const handleRunRetentionSweep = async () => {
    const localSweep = await sessionStorage.runRetentionSweeper({
      rawRetentionDays: retentionPolicy.rawEventRetentionDays,
      failedSyncExpiryDays: retentionPolicy.failedSyncExpiryDays,
      sessionExpiryDays: retentionPolicy.sessionExpiryDays,
    });
    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: 'run_retention_sweeper',
      scope: `${retentionPolicy.rawEventRetentionDays}d`,
      outcome: 'ok',
    });
    setSweepSummary(
      `Sweeper complete (${retentionPolicy.policyStatus}): ${localSweep.expiredPendingSyncCount} pending expired, ${localSweep.purgedRawEventsCount} old raw events purged, ${localSweep.purgedExpiredSessionsCount} expired sessions cleaned.`
    );
    await refreshDashboard();
  };

  const handleExportAll = async (format: 'json' | 'csv') => {
    const events = await sessionStorage.listEvents();
    if (format === 'json') {
      triggerTextFileDownload(exportEventsToJson(events), 'gursha-all-events.json', 'application/json');
    } else {
      triggerTextFileDownload(exportEventsToCsv(events), 'gursha-all-events.csv', 'text/csv');
    }
    await sessionStorage.markAllSyncExported();
    await sessionStorage.appendFacilitatorAccessLog({
      timestampIso: new Date().toISOString(),
      action: 'export_events',
      scope: format,
      outcome: 'ok',
    });
    await refreshDashboard();
  };

  const handleExportLearnerData = async () => {
    if (!selectedLearnerId) return;
    const bundle = await exportLearnerPrivacyBundle(selectedLearnerId);
    triggerTextFileDownload(
      JSON.stringify(bundle, null, 2),
      `${selectedLearnerId.toLowerCase()}-data-export.json`,
      'application/json'
    );
    setPrivacyNotice(
      `Exported pseudonymous data bundle for ${selectedLearnerId} (displayName omitted per GurshaIdentityVault rule).`
    );
    await refreshDashboard();
  };

  const handleDeleteLearnerConfirmed = async (learnerId: string) => {
    const res = await deleteLearnerEverywhere(learnerId, sessionStorage, ACTIVE_SESSION_STORAGE_KEY);
    setConfirmDeleteLearnerId(null);
    setPrivacyNotice(
      `Cascade deletion complete for ${learnerId}: ${res.cascade.deletedSessions} sessions, ${res.cascade.deletedEvents} events, ${res.cascade.deletedPendingSync} queue rows, ${res.cascade.deletedEvidence} evidence records removed${res.deletedIdentityMapping ? ' + GurshaIdentityVault row erased.' : '.'}`
    );
    if (selectedLearnerId === learnerId) {
      setSelectedLearnerId('');
    }
    await refreshDashboard();
  };

  const handleResetSession = async (session: LearnerSessionRecord) => {
    await logLessonEvent({
      eventName: 'SESSION.RESET',
      sessionId: session.sessionId,
      learnerId: session.learnerId,
      cohortId: session.cohortId,
      projectId: session.selectedProjectId,
      stage: session.stage,
      result: 'ok',
    });
    await sessionStorage.deleteSession(session.sessionId);
    if (window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY) === session.sessionId) {
      window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    }
    await refreshDashboard();
  };

  const handleAddRosterEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCohortId.trim() || !newSeatLabel.trim() || !newDisplayName.trim()) {
      setRosterNotice('Enter Cohort ID, Seat Label, and Display Name.');
      return;
    }
    const cleanCohort = newCohortId.trim().toUpperCase();
    await sessionStorage.upsertCohort({
      cohortId: cleanCohort,
      label: cleanCohort,
      isIllustrativeDemo: cleanCohort === 'ADDIS-DEMO',
      createdAtIso: new Date().toISOString(),
    });
    await addRosterEntry({
      cohortId: cleanCohort,
      seatLabel: newSeatLabel.trim(),
      displayName: newDisplayName.trim(),
      isFakeSeed: false,
    });
    setNewDisplayName('');
    setRosterCohort(cleanCohort);
    setRosterNotice(`Added ${newSeatLabel.trim()} to ${cleanCohort} inside GurshaIdentityVault.`);
    await refreshDashboard(cleanCohort);
  };

  const filterOptions = extractSegmentFilterOptions(sessions, allEvents);
  const report = computeAnalyticsDashboards(
    {
      sessions,
      events: allEvents,
      evidence: allEvidence,
      feedback: allFeedback,
    },
    { filter, minN }
  );

  const pendingStatusCounts = {
    pending: allPendingSync.filter((p) => p.status === 'pending').length,
    synced: allPendingSync.filter((p) => p.status === 'synced').length,
    failed: allPendingSync.filter((p) => p.status === 'failed').length,
    expired: allPendingSync.filter((p) => p.status === 'expired').length,
    exported: allPendingSync.filter((p) => p.status === 'exported').length,
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.facilitatorTitle}</h1>
          <p className="mt-1 text-base text-[#334155]">{t.facilitatorSubtitle}</p>
        </div>
        {unlocked && (
          <Button variant="secondary" onClick={() => setUnlocked(false)}>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Lock Facilitator Mode</span>
          </Button>
        )}
      </div>

      {!unlocked ? (
        <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 max-w-xl space-y-6">
          {checkingAuth ? (
            <p className="text-sm text-[#475569]">Checking facilitator PIN configuration…</p>
          ) : envPinConfigured || localPinExists ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <p className="text-sm text-[#334155]">
                {envPinConfigured
                  ? 'PIN is verified against server FACILITATOR_PIN (zero student PII stored on server).'
                  : 'Offline station PIN active (salted SHA-256 hash in local GurshaIdentityVault).'}
              </p>
              <label className="block text-sm font-semibold text-[#0F172A]">
                {t.facilitatorPinLabel}
                <input
                  type="password"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  data-testid="facilitator-pin-input"
                  className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base font-mono text-[#0F172A]"
                />
              </label>
              {authError && <ErrorMessage severity="error" title="PIN Rejected" message={authError} />}
              <Button type="submit" variant="primary" data-testid="facilitator-unlock-btn">
                <Unlock className="h-4 w-4" aria-hidden="true" />
                <span>{t.facilitatorUnlock}</span>
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSetLocalPin} className="space-y-4">
              <div className="rounded-[10px] border border-[#B45309] bg-[#FFFBEB] p-4 text-sm text-[#92400E]">
                No server <code className="font-mono">FACILITATOR_PIN</code> or offline station PIN is set yet. Create a station PIN (minimum 4 characters) to enable Facilitator Mode offline.
              </div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                {t.facilitatorSetupLocalPin}
                <input
                  type="password"
                  autoComplete="off"
                  value={setupPinInput}
                  onChange={(e) => setSetupPinInput(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base font-mono text-[#0F172A]"
                />
              </label>
              {authError && <ErrorMessage severity="error" title="PIN Setup" message={authError} />}
              <Button type="submit" variant="primary">
                <Unlock className="h-4 w-4" aria-hidden="true" />
                <span>Save Station PIN & Unlock</span>
              </Button>
            </form>
          )}
        </section>
      ) : (
        <div className="space-y-8" data-testid="facilitator-dashboard">
          {/* Visible Calming Framing Banner (Required Stage 10 Copy) */}
          <div
            data-testid="dashboard-design-banner"
            className="rounded-[12px] border border-[#1D4ED8] bg-[#EFF6FF] p-4 flex items-start gap-3 text-sm font-semibold text-[#1E3A8A]"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{DASHBOARD_DESIGN_OPPORTUNITY_BANNER}</p>
          </div>

          {/* 1. Aggregate Dashboards (4 Views + 8 Standardized Metrics + Allowed-Only Segmentation + Small-N Suppression) */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Aggregate Continuous-Improvement Dashboards
                </h2>
                <p className="text-xs text-[#475569]">
                  Aggregates only — zero per-child ranking, zero public labels, zero permanent weakness profiles.
                </p>
              </div>
              <Button variant="ghost" onClick={() => refreshDashboard()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Refresh</span>
              </Button>
            </div>

            {/* Allowed Segmentation Dimensions ONLY: project, cohort, appVersion, language, deviceType, sessionDate + minN */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <label className="text-xs font-semibold text-[#0F172A]">
                Cohort
                <select
                  value={filter.cohortId ?? 'all'}
                  onChange={(e) => setFilter((f) => ({ ...f, cohortId: e.target.value }))}
                  data-testid="filter-cohort"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  {filterOptions.cohorts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                Project
                <select
                  value={filter.projectId ?? 'all'}
                  onChange={(e) =>
                    setFilter((f) => ({ ...f, projectId: e.target.value as ProjectId | 'all' }))
                  }
                  data-testid="filter-project"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  <option value="P01">P01</option>
                  <option value="P02">P02</option>
                  <option value="P03">P03</option>
                  <option value="P04">P04</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                Language
                <select
                  value={filter.language ?? 'all'}
                  onChange={(e) =>
                    setFilter((f) => ({ ...f, language: e.target.value as Language | 'all' }))
                  }
                  data-testid="filter-language"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  <option value="en">EN</option>
                  <option value="am">AM</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                Device Type
                <select
                  value={filter.deviceType ?? 'all'}
                  onChange={(e) =>
                    setFilter((f) => ({ ...f, deviceType: e.target.value as DeviceType | 'all' }))
                  }
                  data-testid="filter-device"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  <option value="desktop">desktop</option>
                  <option value="tablet">tablet</option>
                  <option value="mobile">mobile</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                App Version
                <select
                  value={filter.appVersion ?? 'all'}
                  onChange={(e) => setFilter((f) => ({ ...f, appVersion: e.target.value }))}
                  data-testid="filter-version"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  {filterOptions.appVersions.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                Session Date
                <select
                  value={filter.sessionDate ?? 'all'}
                  onChange={(e) => setFilter((f) => ({ ...f, sessionDate: e.target.value }))}
                  data-testid="filter-date"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono"
                >
                  <option value="all">All</option>
                  {filterOptions.sessionDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-[#0F172A]">
                Min Group (n)
                <input
                  type="number"
                  min={2}
                  max={50}
                  value={minN}
                  onChange={(e) => setMinN(Math.max(2, Number(e.target.value) || SMALL_N_THRESHOLD))}
                  data-testid="filter-min-n"
                  className="mt-1 w-full min-h-[40px] rounded-[8px] border border-[#64748B] bg-white px-2 text-xs font-mono tabular-nums"
                />
              </label>
            </div>

            {report.empty ? (
              <div
                data-testid="dashboard-empty-state"
                className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-6 text-sm text-[#475569]"
              >
                No sessions match the selected filters yet. Adjust filters or start a lesson session on this station.
              </div>
            ) : report.suppressedSmallN ? (
              <div
                data-testid="small-n-suppression-notice"
                className="rounded-[10px] border border-[#B45309] bg-[#FFFBEB] p-5 flex items-start gap-3 text-sm text-[#92400E]"
              >
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    Small-n privacy suppression active ({report.totalMatchingSessions} matching session
                    {report.totalMatchingSessions === 1 ? '' : 's'}; minimum required: {report.minN}).
                  </p>
                  <p className="mt-1 text-xs">
                    All four dashboards remain hidden below n={report.minN} so individual learners cannot be inferred from small group totals.
                  </p>
                </div>
              </div>
            ) : report.metrics ? (
              <div className="space-y-6" data-testid="dashboards-populated-panel">
                {/* 8 Standardized Core Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Project Selection Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.projectSelectionRate)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Icon Completion Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.iconCompletionRate)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Handoff Success</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.handoffSuccess)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">First-Action Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.firstActionRate)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Help-Request Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.helpRequestRate)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Save Failure Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.saveFailureRate)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Task Completion Time</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {report.metrics.taskCompletionTimeMinutes !== null
                        ? `${report.metrics.taskCompletionTimeMinutes} min`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold text-[#475569]">Learning Outcome Rate</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                      {formatPercent(report.metrics.learningOutcomeRate)}
                    </p>
                  </div>
                </div>

                {/* 4 Segmented Dashboard Tabs */}
                <div className="flex flex-wrap gap-1.5 rounded-[10px] bg-[#F1F5F9] p-1.5">
                  {(
                    [
                      { id: 'funnel', label: '1. Experience Funnel' },
                      { id: 'usability', label: '2. Usability' },
                      { id: 'learning', label: '3. Learning (S10)' },
                      { id: 'student_voice', label: '4. Student Voice' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => void handleSwitchTab(tab.id)}
                      data-testid={`dashboard-tab-${tab.id}`}
                      className={`min-h-[40px] rounded-[8px] px-4 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-white text-[#0F172A] border border-[#CBD5E1]'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Experience Funnel */}
                {activeTab === 'funnel' && report.experienceFunnel && (
                  <div className="space-y-3" data-testid="dashboard-view-funnel">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      Experience Funnel ({report.totalMatchingSessions} sessions)
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#CBD5E1] text-[#475569]">
                            <th className="py-2 pr-4">Funnel Stage</th>
                            <th className="py-2 pr-4 text-right">Sessions</th>
                            <th className="py-2 text-right">Rate from Start</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.experienceFunnel.map((step) => (
                            <tr key={step.id} className="border-b border-[#EEF2F6]">
                              <td className="py-2.5 pr-4 font-semibold text-[#0F172A]">{step.label}</td>
                              <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#0F172A]">
                                {step.count}
                              </td>
                              <td className="py-2.5 text-right font-mono tabular-nums text-[#1E40AF]">
                                {formatPercent(step.rateFromStart)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Tab 2: Usability */}
                {activeTab === 'usability' && report.usability && (
                  <div className="space-y-4" data-testid="dashboard-view-usability">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Save Failures</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                          {report.usability.saveFailuresCount} / {report.usability.saveAttemptsCount}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Navigation Reversals</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                          {report.usability.navigationReversalsCount}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Help Requests Total</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                          {report.usability.helpRequestsTotal}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Repeated Attempts</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                          {report.usability.repeatedAttemptsCount}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#0F172A] mb-2">
                        Median Seconds Per Stage (S01–S10)
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {Object.entries(report.usability.medianSecondsPerStage).map(([stage, sec]) => (
                          <div
                            key={stage}
                            className="rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 flex items-center justify-between text-xs"
                          >
                            <span className="font-mono font-bold text-[#0F172A]">{stage}</span>
                            <span className="font-mono tabular-nums text-[#334155]">
                              {sec !== null ? `${sec}s` : '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Learning (Facilitator-Verified Outcomes) */}
                {activeTab === 'learning' && report.learning && (
                  <div className="space-y-4" data-testid="dashboard-view-learning">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Verified Checks (S10)</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.learning.verifiedSessionsCount}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Level 1 — Emerging</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.learning.rubricDistribution.level1}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Level 2 — Developing</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.learning.rubricDistribution.level2}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Level 3 — Complete Demo</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.learning.rubricDistribution.level3}
                        </p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#CBD5E1] text-[#475569]">
                            <th className="py-2 pr-4">Observable Skill</th>
                            <th className="py-2 pr-4 text-right">Seen Independently</th>
                            <th className="py-2 pr-4 text-right">Seen With Support</th>
                            <th className="py-2 text-right">Not Yet Seen</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.learning.sevenSkillsSummary.map((row) => {
                            const meta = SEVEN_OBSERVABLE_SKILLS.find((s) => s.id === row.skillId);
                            return (
                              <tr key={row.skillId} className="border-b border-[#EEF2F6]">
                                <td className="py-2 pr-4 font-medium text-[#0F172A]">
                                  {meta?.title.en ?? row.skillId}
                                </td>
                                <td className="py-2 pr-4 text-right font-mono tabular-nums">
                                  {row.seenIndependently}
                                </td>
                                <td className="py-2 pr-4 text-right font-mono tabular-nums">
                                  {row.seenWithSupport}
                                </td>
                                <td className="py-2 text-right font-mono tabular-nums">{row.notYetSeen}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Tab 4: Student Voice */}
                {activeTab === 'student_voice' && report.studentVoice && (
                  <div className="space-y-4" data-testid="dashboard-view-student_voice">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Feedback Submitted</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.studentVoice.feedbackSubmittedCount}
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">Feedback Skipped</p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums">
                          {report.studentVoice.feedbackSkippedCount} (
                          {formatPercent(report.studentVoice.feedbackSkipRate)})
                        </p>
                      </div>
                      <div className="rounded-[8px] border border-[#CBD5E1] p-3">
                        <p className="text-xs text-[#475569]">D004 Sharing Choices</p>
                        <p className="mt-1 font-mono text-xs text-[#334155]">
                          show:{report.studentVoice.explanationFormatCounts.show_privately} · say:
                          {report.studentVoice.explanationFormatCounts.say_out_loud} · write:
                          {report.studentVoice.explanationFormatCounts.write_it} · facilitator:
                          {report.studentVoice.explanationFormatCounts.with_facilitator} · skip:
                          {report.studentVoice.explanationFormatCounts.skipped}
                        </p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#CBD5E1] text-[#475569]">
                            <th className="py-2 pr-4">Coded Feedback Prompt</th>
                            <th className="py-2 pr-4 text-right">Responses</th>
                            <th className="py-2 text-right">Mean (1–3 scale)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.studentVoice.likertAverages.map((row) => {
                            const meta = EXPERIENCE_FEEDBACK_ITEMS.find((i) => i.id === row.itemId);
                            return (
                              <tr key={row.itemId} className="border-b border-[#EEF2F6]">
                                <td className="py-2 pr-4 font-medium text-[#0F172A]">
                                  {meta?.prompt.en ?? row.itemId}
                                </td>
                                <td className="py-2 pr-4 text-right font-mono tabular-nums">
                                  {row.responseCount}
                                </td>
                                <td className="py-2 text-right font-mono tabular-nums">
                                  {row.averageOutOf3 !== null ? row.averageOutOf3.toFixed(2) : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </section>

          {/* 2. Offline-First Sync Queue & Retention Sweeper */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Offline-First Sync Queue & Retention Sweeper
            </h2>
            <p className="text-xs text-[#475569]">
              Retention schedule ({retentionPolicy.policyStatus}): raw events reviewed within{' '}
              <span className="font-mono font-bold">{retentionPolicy.rawEventRetentionDays}</span> days; failed sync items expire after{' '}
              <span className="font-mono font-bold">{retentionPolicy.failedSyncExpiryDays}</span> days. Zero third-party analytics SDKs.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  { label: 'Pending', val: pendingStatusCounts.pending, id: 'pending' },
                  { label: 'Synced', val: pendingStatusCounts.synced, id: 'synced' },
                  { label: 'Failed (Backoff)', val: pendingStatusCounts.failed, id: 'failed' },
                  { label: 'Expired', val: pendingStatusCounts.expired, id: 'expired' },
                  { label: 'Manual Exported', val: pendingStatusCounts.exported, id: 'exported' },
                ] as const
              ).map((cell) => (
                <div
                  key={cell.id}
                  data-testid={`sync-count-${cell.id}`}
                  className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3"
                >
                  <p className="text-xs font-semibold text-[#475569]">{cell.label}</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#0F172A]">
                    {cell.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={handleSyncNow} data-testid="sync-now-btn">
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                <span>Sync Queue Now (Idempotent)</span>
              </Button>
              <Button
                variant="secondary"
                onClick={handleRunRetentionSweep}
                data-testid="run-retention-sweeper-btn"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Run Retention Sweeper</span>
              </Button>
              <Button variant="secondary" onClick={() => handleExportAll('json')}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export All Events (JSON)</span>
              </Button>
              <Button variant="secondary" onClick={() => handleExportAll('csv')}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export All Events (CSV)</span>
              </Button>
            </div>

            {syncResult && (
              <p role="status" data-testid="sync-status-notice" className="text-xs font-semibold text-[#065F46]">
                Sync result: {syncResult.status} (attempted {syncResult.attemptedCount}, confirmed{' '}
                {syncResult.syncedCount}, duplicates ignored {syncResult.duplicateCount}
                {syncResult.error ? `, error: ${syncResult.error}` : ''}).
              </p>
            )}
            {sweepSummary && (
              <p role="status" data-testid="sweep-status-notice" className="text-xs font-semibold text-[#1E3A8A]">
                {sweepSummary}
              </p>
            )}
          </section>

          {/* 3. Learner Privacy Controls (Export-a-Learner's-Data & Delete-a-Learner Cascade) */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Learner Privacy Controls (Export & Delete Cascade)
            </h2>
            <p className="text-sm text-[#475569]">
              Delete cascades across all <code className="font-mono">GurshaSessionDB</code> tables and erases the matching local{' '}
              <code className="font-mono">GurshaIdentityVault</code> row.
            </p>

            {learners.length === 0 ? (
              <p className="text-sm text-[#475569]">No learners currently stored in GurshaSessionDB.</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="text-xs font-semibold text-[#0F172A]">
                    Select Pseudonymous Learner ID
                    <select
                      value={selectedLearnerId}
                      onChange={(e) => {
                        setSelectedLearnerId(e.target.value);
                        setConfirmDeleteLearnerId(null);
                      }}
                      data-testid="privacy-learner-select"
                      className="mt-1 block min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-sm font-mono text-[#0F172A]"
                    >
                      {learners.map((lrn) => (
                        <option key={lrn.learnerId} value={lrn.learnerId}>
                          {lrn.learnerId} ({lrn.cohortId} · {lrn.seatToken})
                        </option>
                      ))}
                    </select>
                  </label>

                  <Button
                    variant="secondary"
                    onClick={handleExportLearnerData}
                    data-testid="export-learner-btn"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export Learner Data (JSON)</span>
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => setConfirmDeleteLearnerId(selectedLearnerId)}
                    data-testid="delete-learner-btn"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete Learner (Cascade)</span>
                  </Button>
                </div>

                {confirmDeleteLearnerId && (
                  <div
                    data-testid="confirm-delete-learner-panel"
                    className="rounded-[10px] border border-[#B91C1C] bg-[#FEF2F2] p-4 space-y-3"
                  >
                    <p className="text-sm font-bold text-[#991B1B]">
                      Confirm permanent cascade delete for{' '}
                      <span className="font-mono">{confirmDeleteLearnerId}</span>?
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="danger"
                        onClick={() => handleDeleteLearnerConfirmed(confirmDeleteLearnerId)}
                        data-testid="confirm-delete-learner-yes"
                      >
                        Yes, Permanently Erase All Stores
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setConfirmDeleteLearnerId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {privacyNotice && (
                  <p role="status" data-testid="privacy-action-notice" className="text-xs font-semibold text-[#065F46]">
                    {privacyNotice}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 4. Facilitator Access Log */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Facilitator Access Log</h2>
            {accessLogs.length === 0 ? (
              <p className="text-sm text-[#475569]">No access events logged yet.</p>
            ) : (
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse" data-testid="access-log-table">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] text-[#475569]">
                      <th className="py-2 pr-4">Timestamp</th>
                      <th className="py-2 pr-4">Action</th>
                      <th className="py-2 pr-4">Scope</th>
                      <th className="py-2">Outcome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accessLogs.slice(0, 25).map((log, idx) => (
                      <tr key={log.accessId ?? idx} className="border-b border-[#EEF2F6]">
                        <td className="py-2 pr-4 font-mono tabular-nums text-[#475569]">
                          {log.timestampIso}
                        </td>
                        <td className="py-2 pr-4 font-mono font-semibold text-[#0F172A]">{log.action}</td>
                        <td className="py-2 pr-4 font-mono text-[#334155]">{log.scope}</td>
                        <td className="py-2 font-mono text-[#065F46]">{log.outcome}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 5. Pseudonymous Active Sessions & Reset */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Pseudonymous Sessions on This Station</h2>
            {sessions.length === 0 ? (
              <p className="text-sm text-[#475569]">No sessions stored in GurshaSessionDB.</p>
            ) : (
              <div className="space-y-3">
                {sessions.map((s) => {
                  let tickedCount = 0;
                  if (s.selfProgressJson) {
                    try {
                      const parsed = JSON.parse(s.selfProgressJson) as Record<string, boolean>;
                      tickedCount = Object.values(parsed).filter(Boolean).length;
                    } catch {
                      tickedCount = 0;
                    }
                  }
                  return (
                    <div
                      key={s.sessionId}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-4"
                    >
                      <div>
                        <p className="font-mono text-sm font-bold text-[#0F172A]">{s.sessionId}</p>
                        <p className="font-mono text-xs text-[#475569]">
                          {s.learnerId} · State: {s.state} · Stage: {s.stage} · Project:{' '}
                          {s.selectedProjectId ?? 'None'} · Self-checked steps: {tickedCount} of{' '}
                          {S09_PROGRESS_ITEMS.length}
                        </p>
                      </div>
                      <Button
                        variant="danger"
                        onClick={() => handleResetSession(s)}
                        data-testid={`reset-session-${s.sessionId}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>{t.facilitatorResetSession}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 6. Prepare Cohort & Isolated Roster */}
          <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">{t.facilitatorRosterHeading}</h2>
            <p className="text-sm text-[#475569]">
              Display names entered here stay strictly inside <code className="font-mono">GurshaIdentityVault</code> and are never copied to events or analytics.
            </p>

            <form onSubmit={handleAddRosterEntry} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Cohort Code
                <input
                  type="text"
                  value={newCohortId}
                  onChange={(e) => setNewCohortId(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-sm font-mono text-[#0F172A]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Seat Label
                <input
                  type="text"
                  value={newSeatLabel}
                  onChange={(e) => setNewSeatLabel(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-sm font-mono text-[#0F172A]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Student Display Name
                <input
                  type="text"
                  value={newDisplayName}
                  onChange={(e) => setNewDisplayName(e.target.value)}
                  placeholder="Local station only"
                  className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3 text-sm text-[#0F172A]"
                />
              </label>
              <Button type="submit" variant="primary">
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Roster Seat</span>
              </Button>
            </form>

            {rosterNotice && <p className="text-sm font-semibold text-[#065F46]">{rosterNotice}</p>}

            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-[#475569]">
                Viewing Vault Roster for Cohort: <span className="font-mono">{rosterCohort}</span> ({rosterRows.length} seats)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {rosterRows.map((row) => (
                  <div
                    key={row.learnerId}
                    className="rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-[#0F172A]">{row.displayName}</span>{' '}
                    <span className="font-mono text-[#475569]">({row.learnerId})</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
