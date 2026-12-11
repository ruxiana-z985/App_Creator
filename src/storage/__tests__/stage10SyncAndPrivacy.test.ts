import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  EventIngestStore,
  IngestBatchRequestSchema,
  ServerStrictEventSchema,
} from '../../server/eventIngestStore';
import { addRosterEntry, identityVaultDb } from '../identityStore';
import { logLessonEvent } from '../eventLogger';
import { deleteLearnerEverywhere, exportLearnerPrivacyBundle } from '../privacyControls';
import { DexieSessionStorage, GurshaSessionDatabase } from '../sessionStore';
import { syncPendingEvents } from '../syncManager';

describe('Stage 10: Idempotent Ingestion, Offline Sync Backoff, Retention Sweeper & Learner Cascade', () => {
  it('ingests valid coded events idempotently, deduplicates repeated event_id, and rejects personal fields', () => {
    const store = new EventIngestStore();
    const validEvent = {
      event_id: '22222222-2222-4222-8222-222222222222',
      event_name: 'SESSION.STARTED' as const,
      session_id: 'SES-TEST-S01',
      learner_id: 'LRN-TEST-S01',
      cohort_id: 'TEST',
      project_id: 'P01' as const,
      stage: 'S01' as const,
      timestamp: '2026-12-11T10:00:00.000Z',
      app_version: '0.10.0-stage10',
      source: 'system' as const,
      result: 'ok' as const,
      device_type: 'desktop' as const,
    };

    const first = store.ingestBatch([validEvent], '2026-12-11T10:05:00.000Z');
    expect(first.acceptedCount).toBe(1);
    expect(first.duplicateCount).toBe(0);
    expect(first.totalStoredCount).toBe(1);

    // Repeat sync of exact same event_id NEVER creates a second record
    const second = store.ingestBatch([validEvent], '2026-12-11T10:06:00.000Z');
    expect(second.acceptedCount).toBe(0);
    expect(second.duplicateCount).toBe(1);
    expect(second.confirmedEventIds).toContain(validEvent.event_id);
    expect(second.totalStoredCount).toBe(1);

    // Reject any personal / free-text fields
    const badBatch = IngestBatchRequestSchema.safeParse({
      events: [{ ...validEvent, displayName: 'Real Student Name' }],
    });
    expect(badBatch.success).toBe(false);

    const badNote = IngestBatchRequestSchema.safeParse({
      events: [{ ...validEvent, facilitatorNote: 'Private local note' }],
    });
    expect(badNote.success).toBe(false);
  });

  it('queues offline events, applies exponential backoff on network failure, and syncs idempotently on reconnect', async () => {
    const db = new GurshaSessionDatabase();
    const storage = new DexieSessionStorage(db);
    const serverStore = new EventIngestStore();

    const ev = await logLessonEvent(
      {
        eventName: 'project_selected',
        sessionId: 'SES-CABLE-01',
        learnerId: 'LRN-CABLE-01',
        cohortId: 'CABLE',
        projectId: 'P02',
        stage: 'S03',
        source: 'self-report',
        result: 'ok',
        deviceType: 'desktop',
      },
      storage
    );
    expect(ev).not.toBeNull();

    // 1. Network cable pulled (fetch rejects)
    const failRun = await syncPendingEvents({
      storage,
      nowIso: '2026-12-11T10:00:00.000Z',
      fetchImpl: async () => {
        throw new Error('Network unreachable');
      },
    });
    expect(failRun.status).toBe('failed');
    expect(failRun.nextRetryAtIso).toBe('2026-12-11T10:00:01.000Z');

    const queuedAfterFail = await storage.listAllPendingSync();
    expect(queuedAfterFail).toHaveLength(1);
    expect(queuedAfterFail[0].status).toBe('failed');
    expect(queuedAfterFail[0].attemptCount).toBe(1);

    // 2. Backoff blocks premature automatic retry
    const backoffRun = await syncPendingEvents({
      storage,
      nowIso: '2026-12-11T10:00:00.500Z',
      fetchImpl: async () => new Response('{}', { status: 200 }),
    });
    expect(backoffRun.status).toBe('backoff');

    // 3. Network reconnects -> syncs cleanly to idempotent store, and re-running finds empty pending queue
    const mockFetch: typeof fetch = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { events: Parameters<typeof serverStore.ingestBatch>[0] };
      const res = serverStore.ingestBatch([...body.events]);
      return new Response(JSON.stringify(res), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const reconnectRun = await syncPendingEvents({
      storage,
      nowIso: '2026-12-11T10:00:02.000Z',
      fetchImpl: mockFetch,
    });
    expect(reconnectRun.status).toBe('synced');
    expect(reconnectRun.syncedCount).toBe(1);
    expect(serverStore.getStoredEventsCount()).toBe(1);

    // Even if server receives duplicate event_id again directly, server stays idempotent
    const dupCheck = serverStore.ingestBatch([ServerStrictEventSchema.parse(ev)]);
    expect(dupCheck.duplicateCount).toBe(1);
    expect(serverStore.getStoredEventsCount()).toBe(1);

    // Next sync has 0 pending items
    const idleRun = await syncPendingEvents({ storage, fetchImpl: mockFetch });
    expect(idleRun.status).toBe('empty');

    await db.delete();
  });

  it('runs retention sweeper to expire stale failed items, purge >90d raw events & expired sessions, while preserving active records', async () => {
    const db = new GurshaSessionDatabase();
    const storage = new DexieSessionStorage(db);
    const serverStore = new EventIngestStore();

    // Old session (100 days old) + fresh session (2 days old)
    await storage.saveSession({
      sessionId: 'SES-OLD-01',
      learnerId: 'LRN-OLD-01',
      cohortId: 'OLD',
      state: 'completed',
      previousState: 'facilitator_check',
      stage: 'S10',
      language: 'en',
      reducedMotion: false,
      selectedProjectId: 'P01',
      isIllustrativeDemo: true,
      startedAtIso: '2026-08-01T10:00:00.000Z',
      updatedAtIso: '2026-08-01T10:30:00.000Z',
      expiresAtIso: '2026-10-30T10:00:00.000Z',
    });
    await storage.saveSession({
      sessionId: 'SES-FRESH-01',
      learnerId: 'LRN-FRESH-01',
      cohortId: 'FRESH',
      state: 'icon',
      previousState: 'project_selection',
      stage: 'S05',
      language: 'am',
      reducedMotion: false,
      selectedProjectId: 'P03',
      isIllustrativeDemo: true,
      startedAtIso: '2026-12-09T10:00:00.000Z',
      updatedAtIso: '2026-12-09T10:15:00.000Z',
      expiresAtIso: '2027-03-09T10:00:00.000Z',
    });

    const oldEv = {
      event_id: '33333333-3333-4333-8333-333333333333',
      event_name: 'SESSION.STARTED',
      session_id: 'SES-OLD-01',
      learner_id: 'LRN-OLD-01',
      cohort_id: 'OLD',
      stage: 'S01' as const,
      timestamp: '2026-08-01T10:00:00.000Z',
      app_version: '0.10.0-stage10',
      result: 'ok',
    };
    const freshEv = {
      event_id: '44444444-4444-4444-8444-444444444444',
      event_name: 'SESSION.STARTED',
      session_id: 'SES-FRESH-01',
      learner_id: 'LRN-FRESH-01',
      cohort_id: 'FRESH',
      stage: 'S01' as const,
      timestamp: '2026-12-09T10:00:00.000Z',
      app_version: '0.10.0-stage10',
      result: 'ok',
    };
    await storage.appendEvent(oldEv);
    await storage.appendEvent(freshEv);

    serverStore.ingestBatch([
      { ...oldEv, event_name: 'SESSION.STARTED', result: 'ok' },
      { ...freshEv, event_name: 'SESSION.STARTED', result: 'ok' },
    ]);

    const sweepNow = '2026-12-11T10:00:00.000Z';
    const localResult = await storage.runRetentionSweeper({
      nowIso: sweepNow,
      rawRetentionDays: 90,
      failedSyncExpiryDays: 14,
      sessionExpiryDays: 90,
    });
    expect(localResult.policyStatus).toBe('NEEDS ORGANISATIONAL APPROVAL');
    expect(localResult.purgedRawEventsCount).toBe(1);
    expect(localResult.purgedExpiredSessionsCount).toBe(1);
    expect(localResult.expiredPendingSyncCount).toBe(1);

    expect(await storage.getSession('SES-OLD-01')).toBeUndefined();
    expect(await storage.getSession('SES-FRESH-01')).toBeDefined();
    expect(await storage.listEvents()).toHaveLength(1);

    const serverResult = serverStore.runRetentionSweep({ nowIso: sweepNow, retentionDays: 90 });
    expect(serverResult.purgedCount).toBe(1);
    expect(serverResult.remainingCount).toBe(1);

    await db.delete();
  });

  it('cascades learner deletion across GurshaSessionDB & GurshaIdentityVault, exports learner bundle, and logs facilitator access', async () => {
    const db = new GurshaSessionDatabase();
    const storage = new DexieSessionStorage(db);

    await addRosterEntry({
      cohortId: 'DELTEST',
      seatLabel: 'Seat-01',
      displayName: '[DEMO] Delete Me',
      isFakeSeed: true,
    });
    await addRosterEntry({
      cohortId: 'DELTEST',
      seatLabel: 'Seat-02',
      displayName: '[DEMO] Keep Me',
      isFakeSeed: true,
    });

    for (const num of ['01', '02']) {
      const learnerId = `LRN-DELTEST-SEAT-${num}`;
      const sessionId = `SES-DELTEST-SEAT-${num}`;
      await storage.upsertLearner({
        learnerId,
        cohortId: 'DELTEST',
        seatToken: `Seat-${num}`,
        createdAtIso: '2026-12-11T09:00:00.000Z',
      });
      await storage.saveSession({
        sessionId,
        learnerId,
        cohortId: 'DELTEST',
        state: 'completed',
        previousState: 'facilitator_check',
        stage: 'S10',
        language: 'en',
        reducedMotion: false,
        selectedProjectId: 'P01',
        isIllustrativeDemo: true,
        startedAtIso: '2026-12-11T09:00:00.000Z',
        updatedAtIso: '2026-12-11T09:20:00.000Z',
      });
      await storage.saveLearningEvidence({
        evidenceId: sessionId,
        sessionId,
        learnerId,
        skillStatusesJson: '{}',
        projectRubricLevel: 'level2',
        assistanceLevel: 'none',
        offlineFallbackUsed: false,
        facilitatorNote: 'Local note',
        verifiedByFacilitator: true,
        verifiedAtIso: '2026-12-11T09:20:00.000Z',
      });
      await storage.saveFeedback({
        feedbackId: `${sessionId}-fb`,
        sessionId,
        learnerId,
        responsesJson: JSON.stringify({ understood_what_to_do: 3 }),
        skipped: false,
        createdAtIso: '2026-12-11T09:20:00.000Z',
      });
      await logLessonEvent(
        {
          eventName: 'SESSION.STARTED',
          sessionId,
          learnerId,
          cohortId: 'DELTEST',
          projectId: 'P01',
          stage: 'S01',
          result: 'ok',
        },
        storage
      );
    }

    // Export learner 01 before delete
    const exported = await exportLearnerPrivacyBundle('LRN-DELTEST-SEAT-01', storage);
    expect(exported.sessions).toHaveLength(1);
    expect(exported.learningEvidence).toHaveLength(1);
    expect(exported.localVaultRecordPresent).toBe(true);
    expect(JSON.stringify(exported)).not.toContain('[DEMO] Delete Me');

    // Cascade delete learner 01
    const delResult = await deleteLearnerEverywhere('LRN-DELTEST-SEAT-01', storage);
    expect(delResult.deletedIdentityMapping).toBe(true);
    expect(delResult.cascade.deletedSessions).toBe(1);
    expect(delResult.cascade.deletedEvents).toBe(1);
    expect(delResult.cascade.deletedPendingSync).toBe(1);
    expect(delResult.cascade.deletedEvidence).toBe(1);
    expect(delResult.cascade.deletedFeedback).toBe(1);

    // Learner 01 completely erased; Learner 02 untouched
    expect(await storage.getSession('SES-DELTEST-SEAT-01')).toBeUndefined();
    expect(await identityVaultDb.identityMappings.get('LRN-DELTEST-SEAT-01')).toBeUndefined();
    expect(await storage.getSession('SES-DELTEST-SEAT-02')).toBeDefined();
    expect(await identityVaultDb.identityMappings.get('LRN-DELTEST-SEAT-02')).toBeDefined();

    // Access logs recorded export + delete
    const logs = await storage.listFacilitatorAccessLogs();
    expect(logs.map((l) => l.action)).toContain('export_learner_data');
    expect(logs.map((l) => l.action)).toContain('delete_learner_data');

    await db.delete();
    await identityVaultDb.delete();
  });
});
