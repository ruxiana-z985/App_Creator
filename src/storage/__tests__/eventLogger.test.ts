import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DexieSessionStorage, GurshaSessionDatabase } from '../sessionStore';
import { logLessonEvent, validateStrictEventPayload } from '../eventLogger';
import { computeAggregateSessionStatus, SMALL_N_THRESHOLD } from '../../analytics/sessionSummary';

describe('Strict Privacy Event Logger & Analytics (Stage 5)', () => {
  it('writes valid taxonomy events to IndexedDB via SessionStoragePort', async () => {
    const db = new GurshaSessionDatabase();
    const storage = new DexieSessionStorage(db);

    const ev = await logLessonEvent(
      {
        eventName: 'PIXEL_ICON_STUDIO.OPENED',
        sessionId: 'SES-ADDIS-DEMO-SEAT-02',
        learnerId: 'LRN-ADDIS-DEMO-SEAT-02',
        cohortId: 'ADDIS-DEMO',
        projectId: 'P02',
        stage: 'S05',
        result: 'ok',
      },
      storage
    );

    expect(ev).not.toBeNull();
    expect(ev?.event_name).toBe('PIXEL_ICON_STUDIO.OPENED');
    expect(ev?.timestamp).toMatch(/Z$/);

    const stored = await storage.listEvents('SES-ADDIS-DEMO-SEAT-02');
    expect(stored).toHaveLength(1);
    expect(stored[0].project_id).toBe('P02');

    const pending = await storage.listPendingSync();
    expect(pending.length).toBeGreaterThanOrEqual(1);
    await db.delete();
  });

  it('rejects any personal fields, free-text fields, or arbitrary result strings', () => {
    expect(() =>
      validateStrictEventPayload({
        event_id: '11111111-1111-4111-8111-111111111111',
        event_name: 'SESSION.STARTED',
        session_id: 'SES-ADDIS-DEMO-SEAT-02',
        learner_id: 'LRN-ADDIS-DEMO-SEAT-02',
        cohort_id: 'ADDIS-DEMO',
        stage: 'S01',
        timestamp: '2026-12-11T10:00:00.000Z',
        app_version: '0.5.0-stage5',
        displayName: 'Should Fail',
      })
    ).toThrow();

    expect(() =>
      validateStrictEventPayload({
        event_id: '11111111-1111-4111-8111-111111111111',
        event_name: 'SESSION.STARTED',
        session_id: 'SES-ADDIS-DEMO-SEAT-02',
        learner_id: 'LRN-ADDIS-DEMO-SEAT-02',
        cohort_id: 'ADDIS-DEMO',
        stage: 'S01',
        timestamp: '2026-12-11T10:00:00.000Z',
        app_version: '0.5.0-stage5',
        result: 'some arbitrary free text comment',
      })
    ).toThrow();
  });

  it('enforces small-n privacy suppression below SMALL_N_THRESHOLD', () => {
    const makeSession = (idx: number) => ({
      sessionId: `SES-${idx}`,
      learnerId: `LRN-C-S${idx}`,
      cohortId: 'C',
      state: 'icon' as const,
      previousState: 'project_selection' as const,
      stage: 'S05' as const,
      language: 'en' as const,
      reducedMotion: false,
      selectedProjectId: 'P01' as const,
      isIllustrativeDemo: true,
      startedAtIso: '2026-12-11T10:00:00.000Z',
      updatedAtIso: '2026-12-11T10:00:00.000Z',
    });

    const underThreshold = computeAggregateSessionStatus([makeSession(1), makeSession(2)]);
    expect(underThreshold.suppressedSmallN).toBe(true);

    const atThreshold = computeAggregateSessionStatus(
      Array.from({ length: SMALL_N_THRESHOLD }, (_, i) => makeSession(i))
    );
    expect(atThreshold.suppressedSmallN).toBe(false);
    expect(atThreshold.byProject.P01).toBe(SMALL_N_THRESHOLD);
  });
});
