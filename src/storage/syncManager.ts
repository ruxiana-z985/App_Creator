import {
  SYNC_BASE_BACKOFF_MS,
  SYNC_MAX_ATTEMPTS,
  SYNC_MAX_BACKOFF_MS,
  computeBackoffDelayMs,
} from '../config/retentionConfig';
import {
  sessionStorage,
  type EventRecord,
  type SessionStoragePort,
} from './sessionStore';

/**
 * OFFLINE-FIRST IDEMPOTENT SYNC MANAGER (Stage 10)
 *
 * Reads queued events from pending_sync, uploads in batches to same-app
 * POST /api/events/ingest, honors exponential backoff on failure, and marks
 * confirmed event_id items synced only on verified server acknowledgment.
 *
 * HARD ISOLATION: Never imports identityStore or GurshaIdentityVault.
 */

export interface SyncRunResult {
  status: 'synced' | 'empty' | 'offline' | 'backoff' | 'failed';
  attemptedCount: number;
  syncedCount: number;
  duplicateCount: number;
  nextRetryAtIso?: string;
  error?: string;
}

export async function syncPendingEvents(options?: {
  storage?: SessionStoragePort;
  fetchImpl?: typeof fetch;
  nowIso?: string;
  ignoreBackoff?: boolean;
  maxAttempts?: number;
  batchSize?: number;
  endpointUrl?: string;
}): Promise<SyncRunResult> {
  const storage = options?.storage ?? sessionStorage;
  const fetchImpl = options?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : undefined);
  const nowIso = options?.nowIso ?? new Date().toISOString();
  const nowMs = Date.parse(nowIso);
  const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  const maxAttempts = options?.maxAttempts ?? SYNC_MAX_ATTEMPTS;
  const batchSize = options?.batchSize ?? 100;
  const endpointUrl = options?.endpointUrl ?? '/api/events/ingest';

  const candidates = await storage.listPendingSync();
  if (candidates.length === 0) {
    return { status: 'empty', attemptedCount: 0, syncedCount: 0, duplicateCount: 0 };
  }

  // Filter out expired or backoff-deferred rows
  const nonExpired = candidates.filter((item) => item.expiresAtIso > nowIso);
  if (nonExpired.length === 0) {
    await storage.runRetentionSweeper({ nowIso });
    return { status: 'empty', attemptedCount: 0, syncedCount: 0, duplicateCount: 0 };
  }

  const readyItems = options?.ignoreBackoff
    ? nonExpired
    : nonExpired.filter((item) => !item.nextRetryAtIso || item.nextRetryAtIso <= nowIso);

  if (readyItems.length === 0) {
    const earliestNext = nonExpired
      .map((i) => i.nextRetryAtIso)
      .filter((d): d is string => Boolean(d))
      .sort()[0];
    return {
      status: 'backoff',
      attemptedCount: 0,
      syncedCount: 0,
      duplicateCount: 0,
      nextRetryAtIso: earliestNext,
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'offline', attemptedCount: 0, syncedCount: 0, duplicateCount: 0 };
  }

  if (!fetchImpl) {
    return {
      status: 'failed',
      attemptedCount: 0,
      syncedCount: 0,
      duplicateCount: 0,
      error: 'Fetch API unavailable',
    };
  }

  const batch = readyItems.slice(0, batchSize);
  const batchEventIds = batch.map((item) => item.eventId);
  const payloads: EventRecord[] = [];
  for (const item of batch) {
    try {
      payloads.push(JSON.parse(item.payloadJson) as EventRecord);
    } catch {
      // Skip malformed row safely
    }
  }

  if (payloads.length === 0) {
    return { status: 'empty', attemptedCount: 0, syncedCount: 0, duplicateCount: 0 };
  }

  const highestAttempt = Math.max(...batch.map((b) => b.attemptCount ?? 0));
  const nextDelayMs = computeBackoffDelayMs(
    highestAttempt + 1,
    SYNC_BASE_BACKOFF_MS,
    SYNC_MAX_BACKOFF_MS
  );
  const nextRetryAtIso = new Date(safeNowMs + nextDelayMs).toISOString();

  try {
    const response = await fetchImpl(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: payloads }),
    });

    if (!response.ok) {
      const errText = `HTTP ${response.status}`;
      await storage.markSyncAttemptFailed(
        batchEventIds,
        errText,
        nextRetryAtIso,
        nowIso,
        maxAttempts
      );
      return {
        status: 'failed',
        attemptedCount: payloads.length,
        syncedCount: 0,
        duplicateCount: 0,
        nextRetryAtIso,
        error: errText,
      };
    }

    const data = (await response.json()) as {
      acceptedEventIds?: string[];
      duplicateEventIds?: string[];
      confirmedEventIds?: string[];
    };

    const confirmedIds = Array.isArray(data.confirmedEventIds)
      ? data.confirmedEventIds
      : [...(data.acceptedEventIds ?? []), ...(data.duplicateEventIds ?? [])];

    await storage.markSyncConfirmed(confirmedIds, nowIso);

    return {
      status: 'synced',
      attemptedCount: payloads.length,
      syncedCount: confirmedIds.length,
      duplicateCount: Array.isArray(data.duplicateEventIds) ? data.duplicateEventIds.length : 0,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    await storage.markSyncAttemptFailed(batchEventIds, msg, nextRetryAtIso, nowIso, maxAttempts);
    return {
      status: 'failed',
      attemptedCount: payloads.length,
      syncedCount: 0,
      duplicateCount: 0,
      nextRetryAtIso,
      error: msg,
    };
  }
}
