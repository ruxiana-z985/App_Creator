import { DEFAULT_MIN_N_SUPPRESSION } from '../config/retentionConfig';
import { EXPERIENCE_FEEDBACK_ITEMS, SEVEN_OBSERVABLE_SKILLS } from '../data/projectKits';
import type { ProjectId } from '../design/tokens';
import type { Language } from '../i18n/translations';
import type { LessonStage } from '../state/sessionStateMachine';
import type {
  DeviceType,
  EventRecord,
  FeedbackRecord,
  LearnerSessionRecord,
  LearningEvidenceRecord,
  ProjectRubricLevel,
  SkillLevelStatus,
} from '../storage/sessionStore';

/**
 * AGGREGATE ANALYTICS ENGINE (Stage 10 — D003 + D009 + Privacy Rule)
 *
 * Strictly consumes pseudonymous records only. Never imports identityStore.
 * Computes 4 aggregate dashboards and 8 standardized metrics with configurable
 * small-n suppression. No per-child ranking, no public labels, no weakness profiles.
 */

export const SMALL_N_THRESHOLD = DEFAULT_MIN_N_SUPPRESSION;

export const DASHBOARD_DESIGN_OPPORTUNITY_BANNER =
  'Help requests and long times may show the design needs improving, not that a child is failing.';

const ALL_STAGES: LessonStage[] = [
  'S01',
  'S02',
  'S03',
  'S04',
  'S05',
  'S06',
  'S07',
  'S08',
  'S09',
  'S10',
];

const STAGE_ORDER: Record<LessonStage, number> = {
  S01: 1,
  S02: 2,
  S03: 3,
  S04: 4,
  S05: 5,
  S06: 6,
  S07: 7,
  S08: 8,
  S09: 9,
  S10: 10,
};

const BUILD_MILESTONE_EVENTS = new Set([
  'component_placed',
  'event_configured',
  'test_completed',
  'error_corrected',
]);

export interface DashboardSegmentFilter {
  projectId?: ProjectId | 'all';
  cohortId?: string | 'all';
  appVersion?: string | 'all';
  language?: Language | 'all';
  deviceType?: DeviceType | 'all';
  sessionDate?: string | 'all'; // YYYY-MM-DD
}

export interface AggregateCohortStatus {
  totalSessions: number;
  suppressedSmallN: boolean;
  byState: Record<string, number>;
  byProject: Record<ProjectId, number>;
}

export interface CoreDashboardMetrics {
  projectSelectionRate: number | null;
  iconCompletionRate: number | null;
  handoffSuccess: number | null;
  firstActionRate: number | null;
  helpRequestRate: number | null;
  saveFailureRate: number | null;
  taskCompletionTimeMinutes: number | null;
  learningOutcomeRate: number | null;
}

export interface FunnelStepMetric {
  id: 'session_started' | 'project_selected' | 'icon_saved' | 'app_inventor_opened' | 'first_build_action';
  label: string;
  count: number;
  rateFromStart: number;
}

export interface UsabilityDashboardData {
  medianSecondsPerStage: Record<LessonStage, number | null>;
  saveFailuresCount: number;
  saveAttemptsCount: number;
  saveFailureRate: number | null;
  navigationReversalsCount: number;
  helpRequestsTotal: number;
  helpRequestRate: number | null;
  repeatedAttemptsCount: number;
}

export interface LearningDashboardData {
  verifiedSessionsCount: number;
  learningOutcomeRate: number | null;
  rubricDistribution: Record<ProjectRubricLevel, number>;
  sevenSkillsSummary: Array<{
    skillId: string;
    seenIndependently: number;
    seenWithSupport: number;
    notYetSeen: number;
  }>;
}

export interface StudentVoiceDashboardData {
  feedbackSubmittedCount: number;
  feedbackSkippedCount: number;
  feedbackSkipRate: number | null;
  likertAverages: Array<{
    itemId: string;
    responseCount: number;
    averageOutOf3: number | null;
  }>;
  explanationFormatCounts: Record<
    'show_privately' | 'say_out_loud' | 'write_it' | 'with_facilitator' | 'skipped',
    number
  >;
}

export interface FourDashboardsReport {
  totalMatchingSessions: number;
  minN: number;
  suppressedSmallN: boolean;
  empty: boolean;
  banner: string;
  appliedFilter: DashboardSegmentFilter;
  metrics: CoreDashboardMetrics | null;
  experienceFunnel: FunnelStepMetric[] | null;
  usability: UsabilityDashboardData | null;
  learning: LearningDashboardData | null;
  studentVoice: StudentVoiceDashboardData | null;
  byState: Record<string, number>;
  byProject: Record<ProjectId, number>;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return Number(sorted[mid].toFixed(2));
  }
  return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
}

export function computeAggregateSessionStatus(
  sessions: ReadonlyArray<LearnerSessionRecord>,
  minN: number = SMALL_N_THRESHOLD
): AggregateCohortStatus {
  const safeMinN = Math.max(2, Math.floor(minN));
  const byState: Record<string, number> = {};
  const byProject: Record<ProjectId, number> = { P01: 0, P02: 0, P03: 0, P04: 0 };

  const suppressedSmallN = sessions.length > 0 && sessions.length < safeMinN;
  if (!suppressedSmallN) {
    for (const s of sessions) {
      byState[s.state] = (byState[s.state] ?? 0) + 1;
      if (s.selectedProjectId) {
        byProject[s.selectedProjectId] += 1;
      }
    }
  }

  return {
    totalSessions: sessions.length,
    suppressedSmallN,
    byState,
    byProject,
  };
}

export function extractSegmentFilterOptions(
  sessions: ReadonlyArray<LearnerSessionRecord>,
  events: ReadonlyArray<EventRecord>
): {
  cohorts: string[];
  appVersions: string[];
  sessionDates: string[];
} {
  const cohorts = new Set<string>();
  const appVersions = new Set<string>();
  const sessionDates = new Set<string>();

  for (const s of sessions) {
    cohorts.add(s.cohortId);
    if (s.appVersion) appVersions.add(s.appVersion);
    sessionDates.add(s.startedAtIso.slice(0, 10));
  }
  for (const e of events) {
    cohorts.add(e.cohort_id);
    if (e.app_version) appVersions.add(e.app_version);
    sessionDates.add(e.timestamp.slice(0, 10));
  }

  return {
    cohorts: Array.from(cohorts).sort(),
    appVersions: Array.from(appVersions).sort(),
    sessionDates: Array.from(sessionDates).sort().reverse(),
  };
}

export function computeAnalyticsDashboards(
  dataset: {
    sessions: ReadonlyArray<LearnerSessionRecord>;
    events: ReadonlyArray<EventRecord>;
    evidence: ReadonlyArray<LearningEvidenceRecord>;
    feedback: ReadonlyArray<FeedbackRecord>;
  },
  options?: {
    filter?: DashboardSegmentFilter;
    minN?: number;
  }
): FourDashboardsReport {
  const filter = options?.filter ?? {};
  const minN = Math.max(2, Math.floor(options?.minN ?? SMALL_N_THRESHOLD));

  // Build lookup of appVersion per session from events if not on session record
  const sessionLatestAppVersion = new Map<string, string>();
  const sessionDeviceType = new Map<string, DeviceType>();
  for (const ev of dataset.events) {
    if (ev.app_version) sessionLatestAppVersion.set(ev.session_id, ev.app_version);
    if (ev.device_type) sessionDeviceType.set(ev.session_id, ev.device_type);
  }

  const matchingSessions = dataset.sessions.filter((s) => {
    if (filter.projectId && filter.projectId !== 'all' && s.selectedProjectId !== filter.projectId) {
      return false;
    }
    if (filter.cohortId && filter.cohortId !== 'all' && s.cohortId !== filter.cohortId) {
      return false;
    }
    if (filter.language && filter.language !== 'all' && s.language !== filter.language) {
      return false;
    }
    const effectiveDevice = s.deviceType ?? sessionDeviceType.get(s.sessionId) ?? 'desktop';
    if (filter.deviceType && filter.deviceType !== 'all' && effectiveDevice !== filter.deviceType) {
      return false;
    }
    const effectiveVersion = s.appVersion ?? sessionLatestAppVersion.get(s.sessionId) ?? '';
    if (filter.appVersion && filter.appVersion !== 'all' && effectiveVersion !== filter.appVersion) {
      return false;
    }
    if (
      filter.sessionDate &&
      filter.sessionDate !== 'all' &&
      s.startedAtIso.slice(0, 10) !== filter.sessionDate
    ) {
      return false;
    }
    return true;
  });

  const total = matchingSessions.length;
  const suppressedSmallN = total > 0 && total < minN;
  const empty = total === 0;

  if (empty || suppressedSmallN) {
    return {
      totalMatchingSessions: total,
      minN,
      suppressedSmallN,
      empty,
      banner: DASHBOARD_DESIGN_OPPORTUNITY_BANNER,
      appliedFilter: filter,
      metrics: null,
      experienceFunnel: null,
      usability: null,
      learning: null,
      studentVoice: null,
      byState: {},
      byProject: { P01: 0, P02: 0, P03: 0, P04: 0 },
    };
  }

  const sessionIds = new Set(matchingSessions.map((s) => s.sessionId));
  const eventsBySession = new Map<string, EventRecord[]>();
  for (const ev of dataset.events) {
    if (!sessionIds.has(ev.session_id)) continue;
    const list = eventsBySession.get(ev.session_id) ?? [];
    list.push(ev);
    eventsBySession.set(ev.session_id, list);
  }
  for (const list of eventsBySession.values()) {
    list.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }

  const evidenceBySession = new Map<string, LearningEvidenceRecord>();
  for (const evi of dataset.evidence) {
    if (sessionIds.has(evi.sessionId)) {
      evidenceBySession.set(evi.sessionId, evi);
    }
  }

  const feedbackBySession = new Map<string, FeedbackRecord>();
  for (const fb of dataset.feedback) {
    if (sessionIds.has(fb.sessionId)) {
      feedbackBySession.set(fb.sessionId, fb);
    }
  }

  // Breakdowns
  const byState: Record<string, number> = {};
  const byProject: Record<ProjectId, number> = { P01: 0, P02: 0, P03: 0, P04: 0 };

  let projectSelectedCount = 0;
  let iconSavedCount = 0;
  let launchStartedSessions = 0;
  let launchSucceededSessions = 0;
  let reachedBuildingSessions = 0;
  let firstBuildActionSessions = 0;
  let sessionsWithHelp = 0;
  let helpRequestsTotal = 0;
  let saveAttemptsCount = 0;
  let saveFailuresCount = 0;
  let navigationReversalsCount = 0;
  let repeatedAttemptsCount = 0;
  const completionMinutesList: number[] = [];
  const stageDurationsSeconds: Record<LessonStage, number[]> = {
    S01: [],
    S02: [],
    S03: [],
    S04: [],
    S05: [],
    S06: [],
    S07: [],
    S08: [],
    S09: [],
    S10: [],
  };

  let reachedS10OrCompleted = 0;
  let verifiedSessionsCount = 0;
  let positiveOutcomeSessions = 0;
  const rubricDistribution: Record<ProjectRubricLevel, number> = {
    not_assessed: 0,
    level1: 0,
    level2: 0,
    level3: 0,
  };
  const skillCounts = new Map<string, { ind: number; sup: number; not: number }>();
  for (const sk of SEVEN_OBSERVABLE_SKILLS) {
    skillCounts.set(sk.id, { ind: 0, sup: 0, not: 0 });
  }

  let feedbackSubmittedCount = 0;
  let feedbackSkippedCount = 0;
  const likertSums = new Map<string, { sum: number; count: number }>();
  for (const item of EXPERIENCE_FEEDBACK_ITEMS) {
    likertSums.set(item.id, { sum: 0, count: 0 });
  }
  const explanationFormatCounts = {
    show_privately: 0,
    say_out_loud: 0,
    write_it: 0,
    with_facilitator: 0,
    skipped: 0,
  };

  for (const s of matchingSessions) {
    byState[s.state] = (byState[s.state] ?? 0) + 1;
    if (s.selectedProjectId) {
      byProject[s.selectedProjectId] += 1;
      projectSelectedCount += 1;
    }

    const sEvents = eventsBySession.get(s.sessionId) ?? [];
    const hasIconSaved =
      sEvents.some((e) => e.event_name === 'icon_save_succeeded' || e.event_name === 'icon_export_succeeded') ||
      STAGE_ORDER[s.stage] >= 7;
    if (hasIconSaved) iconSavedCount += 1;

    const launchStartsInSession = sEvents.filter((e) => e.event_name === 'app_inventor_launch_started').length;
    if (launchStartsInSession > 0) {
      launchStartedSessions += 1;
      if (launchStartsInSession > 1) repeatedAttemptsCount += launchStartsInSession - 1;
    }

    const hasLaunchSuccess = sEvents.some((e) => e.event_name === 'app_inventor_launch_succeeded');
    if (hasLaunchSuccess) launchSucceededSessions += 1;

    const reachedHandoffOrBuild =
      STAGE_ORDER[s.stage] >= 7 ||
      s.state === 'handoff' ||
      s.state === 'building' ||
      s.state === 'facilitator_check' ||
      s.state === 'completed' ||
      sEvents.some(
        (e) =>
          e.event_name === 'APP_INVENTOR.HANDOFF_VIEWED' ||
          e.event_name === 'APP_INVENTOR.BUILDING_STARTED'
      );
    if (reachedHandoffOrBuild) reachedBuildingSessions += 1;

    const hasFirstBuildAction =
      sEvents.some((e) => BUILD_MILESTONE_EVENTS.has(e.event_name)) ||
      (s.selfProgressJson
        ? Object.entries(JSON.parse(s.selfProgressJson) as Record<string, boolean>).some(
            ([k, v]) => v && k !== 'picked_project' && k !== 'icon_saved'
          )
        : false);
    if (hasFirstBuildAction) firstBuildActionSessions += 1;

    const evi = evidenceBySession.get(s.sessionId);
    const helpEventsInSession = sEvents.filter((e) => e.event_name === 'help_requested').length;
    const effectiveHelpCount = Math.max(helpEventsInSession, evi?.helpRequestedCount ?? 0);
    if (effectiveHelpCount > 0) {
      sessionsWithHelp += 1;
      helpRequestsTotal += effectiveHelpCount;
    }

    const saveStartsInSession = sEvents.filter((e) => e.event_name === 'icon_save_started').length;
    saveAttemptsCount += saveStartsInSession;
    if (saveStartsInSession > 1) repeatedAttemptsCount += saveStartsInSession - 1;
    saveFailuresCount += sEvents.filter((e) => e.event_name === 'icon_save_failed').length;
    repeatedAttemptsCount += sEvents.filter((e) => e.event_name === 'project_selection_changed').length;

    // Navigation reversals: explicit event OR backward stage jump
    const explicitReversals = sEvents.filter((e) => e.event_name === 'navigation_reversed').length;
    if (explicitReversals > 0) {
      navigationReversalsCount += explicitReversals;
    } else {
      for (let i = 1; i < sEvents.length; i += 1) {
        if (STAGE_ORDER[sEvents[i].stage] < STAGE_ORDER[sEvents[i - 1].stage]) {
          navigationReversalsCount += 1;
        }
      }
    }

    // Per-stage duration calculation from ordered event spans
    for (let i = 0; i < sEvents.length - 1; i += 1) {
      const current = sEvents[i];
      const next = sEvents[i + 1];
      const diffSec = (Date.parse(next.timestamp) - Date.parse(current.timestamp)) / 1000;
      if (Number.isFinite(diffSec) && diffSec >= 0 && diffSec <= 3600) {
        stageDurationsSeconds[current.stage].push(diffSec);
      }
    }

    if (s.state === 'completed') {
      const startMs = Date.parse(
        sEvents.find((e) => e.event_name === 'SESSION.STARTED')?.timestamp ?? s.startedAtIso
      );
      const endMs = Date.parse(
        sEvents.findLast((e) => e.event_name === 'SESSION.COMPLETED')?.timestamp ?? s.updatedAtIso
      );
      if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
        completionMinutesList.push((endMs - startMs) / 60_000);
      }
    }

    if (s.state === 'facilitator_check' || s.state === 'completed' || evi) {
      reachedS10OrCompleted += 1;
    }

    if (evi) {
      const lvl = evi.projectRubricLevel ?? 'not_assessed';
      rubricDistribution[lvl] += 1;
      if (evi.verifiedByFacilitator) {
        verifiedSessionsCount += 1;
        let hasIndependentSkill = false;
        if (evi.sevenSkillsLevelsJson) {
          try {
            const parsedSkills = JSON.parse(evi.sevenSkillsLevelsJson) as Record<
              string,
              SkillLevelStatus
            >;
            for (const sk of SEVEN_OBSERVABLE_SKILLS) {
              const st = parsedSkills[sk.id] ?? 'not_yet_seen';
              const bucket = skillCounts.get(sk.id);
              if (bucket) {
                if (st === 'seen_independently') {
                  bucket.ind += 1;
                  hasIndependentSkill = true;
                } else if (st === 'seen_with_support') {
                  bucket.sup += 1;
                } else {
                  bucket.not += 1;
                }
              }
            }
          } catch {
            // Ignore malformed skills JSON
          }
        }
        if (lvl === 'level2' || lvl === 'level3' || hasIndependentSkill) {
          positiveOutcomeSessions += 1;
        }
      }
      if (evi.explanationFormat) {
        explanationFormatCounts[evi.explanationFormat] += 1;
      }
    } else {
      rubricDistribution.not_assessed += 1;
    }

    const fb = feedbackBySession.get(s.sessionId);
    if (fb) {
      if (fb.skipped) {
        feedbackSkippedCount += 1;
      } else {
        feedbackSubmittedCount += 1;
        if (fb.responsesJson) {
          try {
            const parsed = JSON.parse(fb.responsesJson) as Record<string, number>;
            for (const item of EXPERIENCE_FEEDBACK_ITEMS) {
              const v = parsed[item.id];
              if (typeof v === 'number' && v >= 1 && v <= 3) {
                const entry = likertSums.get(item.id);
                if (entry) {
                  entry.sum += v;
                  entry.count += 1;
                }
              }
            }
          } catch {
            // Ignore malformed feedback responses
          }
        }
      }
    }
  }

  const ratio = (num: number, den: number): number | null =>
    den > 0 ? Number((num / den).toFixed(4)) : null;

  const projectSelectionRate = ratio(projectSelectedCount, total);
  const iconCompletionRate = ratio(iconSavedCount, total);
  const handoffSuccess = ratio(launchSucceededSessions, launchStartedSessions);
  const firstActionRate = ratio(firstBuildActionSessions, reachedBuildingSessions);
  const helpRequestRate = ratio(sessionsWithHelp, total);
  const saveFailureRate = ratio(saveFailuresCount, saveAttemptsCount);
  const taskCompletionTimeMinutes = median(completionMinutesList);
  const learningOutcomeRate = ratio(positiveOutcomeSessions, reachedS10OrCompleted);

  const experienceFunnel: FunnelStepMetric[] = [
    {
      id: 'session_started',
      label: 'Session Started',
      count: total,
      rateFromStart: 1,
    },
    {
      id: 'project_selected',
      label: 'Project Selected',
      count: projectSelectedCount,
      rateFromStart: Number((projectSelectedCount / total).toFixed(4)),
    },
    {
      id: 'icon_saved',
      label: 'Icon Saved',
      count: iconSavedCount,
      rateFromStart: Number((iconSavedCount / total).toFixed(4)),
    },
    {
      id: 'app_inventor_opened',
      label: 'App Inventor Opened',
      count: launchSucceededSessions,
      rateFromStart: Number((launchSucceededSessions / total).toFixed(4)),
    },
    {
      id: 'first_build_action',
      label: 'First Build Action',
      count: firstBuildActionSessions,
      rateFromStart: Number((firstBuildActionSessions / total).toFixed(4)),
    },
  ];

  const medianSecondsPerStage = {} as Record<LessonStage, number | null>;
  for (const st of ALL_STAGES) {
    medianSecondsPerStage[st] = median(stageDurationsSeconds[st]);
  }

  const feedbackTotalResponded = feedbackSubmittedCount + feedbackSkippedCount;

  return {
    totalMatchingSessions: total,
    minN,
    suppressedSmallN: false,
    empty: false,
    banner: DASHBOARD_DESIGN_OPPORTUNITY_BANNER,
    appliedFilter: filter,
    metrics: {
      projectSelectionRate,
      iconCompletionRate,
      handoffSuccess,
      firstActionRate,
      helpRequestRate,
      saveFailureRate,
      taskCompletionTimeMinutes,
      learningOutcomeRate,
    },
    experienceFunnel,
    usability: {
      medianSecondsPerStage,
      saveFailuresCount,
      saveAttemptsCount,
      saveFailureRate,
      navigationReversalsCount,
      helpRequestsTotal,
      helpRequestRate,
      repeatedAttemptsCount,
    },
    learning: {
      verifiedSessionsCount,
      learningOutcomeRate,
      rubricDistribution,
      sevenSkillsSummary: SEVEN_OBSERVABLE_SKILLS.map((sk) => {
        const b = skillCounts.get(sk.id) ?? { ind: 0, sup: 0, not: 0 };
        return {
          skillId: sk.id,
          seenIndependently: b.ind,
          seenWithSupport: b.sup,
          notYetSeen: b.not,
        };
      }),
    },
    studentVoice: {
      feedbackSubmittedCount,
      feedbackSkippedCount,
      feedbackSkipRate: ratio(feedbackSkippedCount, feedbackTotalResponded),
      likertAverages: EXPERIENCE_FEEDBACK_ITEMS.map((item) => {
        const s = likertSums.get(item.id) ?? { sum: 0, count: 0 };
        return {
          itemId: item.id,
          responseCount: s.count,
          averageOutOf3: s.count > 0 ? Number((s.sum / s.count).toFixed(2)) : null,
        };
      }),
      explanationFormatCounts,
    },
    byState,
    byProject,
  };
}
