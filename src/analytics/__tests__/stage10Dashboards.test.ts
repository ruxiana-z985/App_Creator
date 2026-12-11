import { describe, expect, it } from 'vitest';
import {
  computeAnalyticsDashboards,
  DASHBOARD_DESIGN_OPPORTUNITY_BANNER,
} from '../sessionSummary';
import type {
  EventRecord,
  FeedbackRecord,
  LearnerSessionRecord,
  LearningEvidenceRecord,
} from '../../storage/sessionStore';

function buildFixtureDataset() {
  const sessions: LearnerSessionRecord[] = [];
  const events: EventRecord[] = [];
  const evidence: LearningEvidenceRecord[] = [];
  const feedback: FeedbackRecord[] = [];

  for (let i = 1; i <= 5; i += 1) {
    const sid = `SES-C1-S0${i}`;
    const lid = `LRN-C1-S0${i}`;
    const projectId = i <= 2 ? 'P01' : i <= 4 ? 'P02' : 'P03';
    sessions.push({
      sessionId: sid,
      learnerId: lid,
      cohortId: 'COHORT-1',
      state: 'completed',
      previousState: 'facilitator_check',
      stage: 'S10',
      language: i === 5 ? 'am' : 'en',
      reducedMotion: false,
      deviceType: i === 5 ? 'tablet' : 'desktop',
      appVersion: '0.10.0-stage10',
      selectedProjectId: projectId,
      isIllustrativeDemo: true,
      startedAtIso: '2026-12-11T09:00:00.000Z',
      updatedAtIso: '2026-12-11T09:20:00.000Z',
    });

    const addEv = (
      idx: number,
      name: string,
      stage: EventRecord['stage'],
      ts: string,
      opts?: Partial<EventRecord>
    ) => {
      events.push({
        event_id: `00000000-0000-4000-8000-000000000${i}${String(idx).padStart(2, '0')}`,
        event_name: name,
        session_id: sid,
        learner_id: lid,
        cohort_id: 'COHORT-1',
        project_id: projectId,
        stage,
        timestamp: ts,
        app_version: '0.10.0-stage10',
        device_type: i === 5 ? 'tablet' : 'desktop',
        ...opts,
      });
    };

    addEv(1, 'SESSION.STARTED', 'S01', '2026-12-11T09:00:00.000Z', { result: 'ok' });
    addEv(2, 'project_selected', 'S03', '2026-12-11T09:02:00.000Z', { result: 'ok' });
    addEv(3, 'icon_save_started', 'S05', '2026-12-11T09:04:00.000Z', { result: 'ok' });
    if (i === 1) {
      addEv(4, 'icon_save_failed', 'S05', '2026-12-11T09:04:30.000Z', { result: 'save_error' });
      addEv(5, 'icon_save_started', 'S05', '2026-12-11T09:05:00.000Z', { result: 'ok' });
    }
    addEv(6, 'icon_save_succeeded', 'S06', '2026-12-11T09:06:00.000Z', { result: 'ok' });
    addEv(7, 'app_inventor_launch_started', 'S07', '2026-12-11T09:08:00.000Z', { result: 'ok' });
    if (i <= 4) {
      addEv(8, 'app_inventor_launch_succeeded', 'S07', '2026-12-11T09:09:00.000Z', { result: 'ok' });
    }
    if (i <= 4) {
      addEv(9, 'component_placed', 'S09', '2026-12-11T09:12:00.000Z', {
        source: 'self-report',
        result: 'ok',
      });
    }
    if (i === 2) {
      addEv(10, 'navigation_reversed', 'S08', '2026-12-11T09:13:00.000Z', { result: 'ok' });
      addEv(11, 'help_requested', 'S10', '2026-12-11T09:15:00.000Z', {
        source: 'facilitator',
        result: 'ok',
      });
    }
    addEv(12, 'SESSION.COMPLETED', 'S10', '2026-12-11T09:20:00.000Z', {
      source: 'facilitator',
      result: 'ok',
    });

    evidence.push({
      evidenceId: sid,
      sessionId: sid,
      learnerId: lid,
      skillStatusesJson: '{}',
      sevenSkillsLevelsJson: JSON.stringify({
        skill_4: i <= 4 ? 'seen_independently' : 'seen_with_support',
      }),
      projectRubricLevel: i <= 3 ? 'level3' : i === 4 ? 'level2' : 'level1',
      assistanceLevel: i === 2 ? 'prompted' : 'none',
      offlineFallbackUsed: i === 5,
      helpRequestedCount: i === 2 ? 1 : 0,
      explanationFormat: i === 5 ? 'skipped' : 'write_it',
      writtenExplanation: 'LOCAL_ONLY_EXPLANATION_TEXT',
      facilitatorNote: 'LOCAL_ONLY_FACILITATOR_NOTE',
      verifiedByFacilitator: true,
      verifiedAtIso: '2026-12-11T09:20:00.000Z',
    });

    feedback.push({
      feedbackId: `${sid}-fb`,
      sessionId: sid,
      learnerId: lid,
      responsesJson:
        i === 5
          ? undefined
          : JSON.stringify({
              understood_what_to_do: 3,
              know_what_next: 2,
              needed_more_help: 2,
              comfortable_sharing: 3,
              pace_worked: 3,
            }),
      skipped: i === 5,
      createdAtIso: '2026-12-11T09:19:00.000Z',
    });
  }

  return { sessions, events, evidence, feedback };
}

describe('Stage 10: 4 Aggregate Dashboards, 8 Exact Metrics, Segmentation & Small-N Suppression', () => {
  it('suppresses all 4 dashboards below configurable minN and reveals them at >= minN', () => {
    const data = buildFixtureDataset();

    const suppressed = computeAnalyticsDashboards(data, { minN: 6 });
    expect(suppressed.suppressedSmallN).toBe(true);
    expect(suppressed.metrics).toBeNull();
    expect(suppressed.experienceFunnel).toBeNull();
    expect(suppressed.usability).toBeNull();
    expect(suppressed.learning).toBeNull();
    expect(suppressed.studentVoice).toBeNull();

    const visible = computeAnalyticsDashboards(data, { minN: 5 });
    expect(visible.suppressedSmallN).toBe(false);
    expect(visible.banner).toBe(DASHBOARD_DESIGN_OPPORTUNITY_BANNER);
    expect(visible.metrics).not.toBeNull();
  });

  it('computes all 8 standardized metrics and 4 aggregate dashboards without leaking learner IDs or free text', () => {
    const data = buildFixtureDataset();
    const report = computeAnalyticsDashboards(data, { minN: 5 });

    // 8 standardized metrics
    expect(report.metrics?.projectSelectionRate).toBe(1);
    expect(report.metrics?.iconCompletionRate).toBe(1);
    expect(report.metrics?.handoffSuccess).toBe(0.8); // 4/5
    expect(report.metrics?.firstActionRate).toBe(0.8); // 4/5
    expect(report.metrics?.helpRequestRate).toBe(0.2); // 1/5
    expect(report.metrics?.saveFailureRate).toBe(0.1667); // 1 failed / 6 save_started
    expect(report.metrics?.taskCompletionTimeMinutes).toBe(20);
    expect(report.metrics?.learningOutcomeRate).toBe(0.8); // 4/5

    // Dashboard 1: Experience Funnel
    expect(report.experienceFunnel?.map((f) => f.count)).toEqual([5, 5, 5, 4, 4]);

    // Dashboard 2: Usability
    expect(report.usability?.saveFailuresCount).toBe(1);
    expect(report.usability?.navigationReversalsCount).toBe(1);
    expect(report.usability?.helpRequestsTotal).toBe(1);
    expect(report.usability?.repeatedAttemptsCount).toBe(1);
    expect(report.usability?.medianSecondsPerStage.S01).toBe(120);

    // Dashboard 3: Learning
    expect(report.learning?.verifiedSessionsCount).toBe(5);
    expect(report.learning?.rubricDistribution).toEqual({
      not_assessed: 0,
      level1: 1,
      level2: 1,
      level3: 3,
    });

    // Dashboard 4: Student Voice
    expect(report.studentVoice?.feedbackSubmittedCount).toBe(4);
    expect(report.studentVoice?.feedbackSkippedCount).toBe(1);
    expect(report.studentVoice?.feedbackSkipRate).toBe(0.2);
    expect(report.studentVoice?.explanationFormatCounts.write_it).toBe(4);
    expect(report.studentVoice?.explanationFormatCounts.skipped).toBe(1);

    // Zero learner IDs, rankings, or local free-text in aggregate report output
    const serialized = JSON.stringify(report);
    expect(serialized).not.toContain('LRN-C1-');
    expect(serialized).not.toContain('LOCAL_ONLY_EXPLANATION_TEXT');
    expect(serialized).not.toContain('LOCAL_ONLY_FACILITATOR_NOTE');
  });

  it('filters cleanly along allowed segmentation dimensions and respects small-n per subgroup', () => {
    const data = buildFixtureDataset();

    // Only 1 tablet / Amharic session -> suppressed under minN = 2
    const amharicSlice = computeAnalyticsDashboards(data, {
      filter: { language: 'am' },
      minN: 2,
    });
    expect(amharicSlice.totalMatchingSessions).toBe(1);
    expect(amharicSlice.suppressedSmallN).toBe(true);

    // 4 English sessions -> visible under minN = 4
    const englishSlice = computeAnalyticsDashboards(data, {
      filter: { language: 'en', deviceType: 'desktop', sessionDate: '2026-12-11' },
      minN: 4,
    });
    expect(englishSlice.totalMatchingSessions).toBe(4);
    expect(englishSlice.suppressedSmallN).toBe(false);
    expect(englishSlice.metrics?.handoffSuccess).toBe(1);
  });
});
