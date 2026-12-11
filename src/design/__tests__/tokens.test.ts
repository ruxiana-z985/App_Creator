import { describe, expect, it } from 'vitest';
import { getContrastRatio, wcagAuditPairs } from '../tokens';

describe('Design System WCAG 2.1 AA Contrast Gate (D002)', () => {
  it('ensures every registered text/background and UI boundary pair meets or exceeds its minimum ratio', () => {
    for (const pair of wcagAuditPairs) {
      const ratio = getContrastRatio(pair.fg, pair.bg);
      expect(
        ratio,
        `${pair.id} (${pair.label}: ${pair.fg} on ${pair.bg}) returned ${ratio}:1, expected >= ${pair.minimumRatio}:1`
      ).toBeGreaterThanOrEqual(pair.minimumRatio);
    }
  });
});
