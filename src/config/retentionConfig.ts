/**
 * CONFIGURABLE RETENTION, SYNC BACKOFF & SMALL-N SUPPRESSION CONFIG (Stage 10)
 *
 * Default proposal: raw events reviewed within 90 days then deleted or aggregated.
 * Status: NEEDS ORGANISATIONAL APPROVAL.
 */

export const DEFAULT_RAW_EVENT_RETENTION_DAYS = 90;
export const DEFAULT_FAILED_EVENT_EXPIRY_DAYS = 14;
export const DEFAULT_EXPIRED_SESSION_DAYS = 90;
export const DEFAULT_MIN_N_SUPPRESSION = 5;

export const SYNC_BASE_BACKOFF_MS = 1_000;
export const SYNC_MAX_BACKOFF_MS = 30_000;
export const SYNC_MAX_ATTEMPTS = 5;

export interface RetentionPolicyConfig {
  rawEventRetentionDays: number;
  failedSyncExpiryDays: number;
  sessionExpiryDays: number;
  minNSuppression: number;
  policyStatus: 'NEEDS ORGANISATIONAL APPROVAL';
}

function parseBoundedInt(raw: string | undefined | null, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function getRetentionPolicyConfig(envOverrides?: Record<string, string | undefined>): RetentionPolicyConfig {
  const env =
    envOverrides ??
    (typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {});

  return {
    rawEventRetentionDays: parseBoundedInt(
      env.VITE_EVENT_RETENTION_DAYS,
      DEFAULT_RAW_EVENT_RETENTION_DAYS,
      1,
      3650
    ),
    failedSyncExpiryDays: parseBoundedInt(
      env.VITE_FAILED_SYNC_EXPIRY_DAYS,
      DEFAULT_FAILED_EVENT_EXPIRY_DAYS,
      1,
      365
    ),
    sessionExpiryDays: parseBoundedInt(
      env.VITE_SESSION_EXPIRY_DAYS,
      DEFAULT_EXPIRED_SESSION_DAYS,
      1,
      3650
    ),
    minNSuppression: parseBoundedInt(
      env.VITE_SMALL_N_THRESHOLD,
      DEFAULT_MIN_N_SUPPRESSION,
      2,
      100
    ),
    policyStatus: 'NEEDS ORGANISATIONAL APPROVAL',
  };
}

export function computeBackoffDelayMs(
  attemptCount: number,
  baseMs: number = SYNC_BASE_BACKOFF_MS,
  maxMs: number = SYNC_MAX_BACKOFF_MS
): number {
  const safeAttempt = Math.max(1, Math.floor(attemptCount));
  const raw = baseMs * Math.pow(2, safeAttempt - 1);
  return Math.min(maxMs, raw);
}

export function addDaysIso(baseIso: string, days: number): string {
  const ms = Date.parse(baseIso);
  const safeMs = Number.isFinite(ms) ? ms : Date.now();
  return new Date(safeMs + days * 24 * 60 * 60 * 1000).toISOString();
}
