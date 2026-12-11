import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BEAT_DURATIONS_MS,
  getIntroBeatDurationsMs,
  parseConfiguredBeatDuration,
} from '../introConfig';

describe('D001 Configurable Intro Timing (Stage 6)', () => {
  it('returns conservative default beat durations when no override is configured', () => {
    expect(getIntroBeatDurationsMs(null)).toEqual([
      DEFAULT_BEAT_DURATIONS_MS.beat1Spark,
      DEFAULT_BEAT_DURATIONS_MS.beat2Purpose,
      DEFAULT_BEAT_DURATIONS_MS.beat3Action,
    ]);
  });

  it('accepts valid pilot duration overrides and rejects out-of-range values', () => {
    expect(parseConfiguredBeatDuration('12000')).toBe(12000);
    expect(getIntroBeatDurationsMs('10000')).toEqual([10000, 10000, 10000]);
    expect(parseConfiguredBeatDuration('50')).toBeNull();
    expect(parseConfiguredBeatDuration('not-a-number')).toBeNull();
    expect(parseConfiguredBeatDuration('90000')).toBeNull();
  });
});
