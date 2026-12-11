/**
 * D001 CONFIGURABLE INTRO BEAT DURATIONS
 *
 * Conservative default timing drawn from Stage 3 opening-narrative.md (10-25s/beat).
 * Configurable via VITE_INTRO_BEAT_DURATION_MS so pilot teams can tune pacing
 * without touching component logic.
 */

export const DEFAULT_BEAT_DURATIONS_MS = {
  beat1Spark: 14_000,
  beat2Purpose: 18_000,
  beat3Action: 16_000,
} as const;

export function parseConfiguredBeatDuration(rawValue?: string | null): number | null {
  if (!rawValue) return null;
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < 1_000 || parsed > 60_000) {
    return null;
  }
  return Math.round(parsed);
}

export function getIntroBeatDurationsMs(overrideRaw?: string | null): [number, number, number] {
  const envRaw =
    overrideRaw !== undefined
      ? overrideRaw
      : typeof import.meta !== 'undefined' && import.meta.env
        ? (import.meta.env.VITE_INTRO_BEAT_DURATION_MS as string | undefined)
        : undefined;

  const customDuration = parseConfiguredBeatDuration(envRaw);
  if (customDuration !== null) {
    return [customDuration, customDuration, customDuration];
  }
  return [
    DEFAULT_BEAT_DURATIONS_MS.beat1Spark,
    DEFAULT_BEAT_DURATIONS_MS.beat2Purpose,
    DEFAULT_BEAT_DURATIONS_MS.beat3Action,
  ];
}
