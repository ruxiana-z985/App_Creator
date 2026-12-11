import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SessionEntrySchema,
  derivePseudonymousLearnerId,
  exportEventsToCsv,
  exportEventsToJson,
  type EventRecord,
} from '../sessionStore';

describe('D009 Privacy & Storage Boundary', () => {
  it('sessionStore, eventLogger, and analytics never import identityStore or GurshaIdentityVault', () => {
    const filesToCheck = [
      path.resolve(__dirname, '../sessionStore.ts'),
      path.resolve(__dirname, '../eventLogger.ts'),
      path.resolve(__dirname, '../syncManager.ts'),
      path.resolve(__dirname, '../../analytics/sessionSummary.ts'),
    ];
    for (const filePath of filesToCheck) {
      const source = fs.readFileSync(filePath, 'utf8');
      const importLines = source
        .split('\n')
        .filter((line) => /^\s*(import|export\s+.*\s+from)\b/.test(line))
        .join('\n');
      expect(importLines, `${path.basename(filePath)} must not import identityStore`).not.toContain(
        'identityStore'
      );
      expect(importLines, `${path.basename(filePath)} must not import GurshaIdentityVault`).not.toContain(
        'GurshaIdentityVault'
      );
      expect(source, `${path.basename(filePath)} must not reference displayName`).not.toContain('displayName');
    }
  });

  it('validates pseudonymous cohort and seat tokens cleanly', () => {
    expect(SessionEntrySchema.safeParse({ cohortId: 'ADDIS-DEMO', seatToken: 'Seat-07' }).success).toBe(true);
    expect(SessionEntrySchema.safeParse({ cohortId: 'A', seatToken: 'S' }).success).toBe(false);
    expect(derivePseudonymousLearnerId('addis-demo', 'seat-07')).toBe('LRN-ADDIS-DEMO-SEAT-07');
  });

  it('exports local events queue to JSON and CSV without PII fields', () => {
    const sample: EventRecord[] = [
      {
        event_id: '11111111-1111-4111-8111-111111111111',
        event_name: 'SESSION.STARTED',
        session_id: 'SES-ADDIS-DEMO-SEAT-07',
        learner_id: 'LRN-ADDIS-DEMO-SEAT-07',
        cohort_id: 'ADDIS-DEMO',
        stage: 'S01',
        timestamp: '2026-12-11T10:00:00.000Z',
        app_version: '0.5.0-stage5',
        result: 'ok',
      },
    ];
    const json = exportEventsToJson(sample);
    const csv = exportEventsToCsv(sample);
    expect(json).toContain('LRN-ADDIS-DEMO-SEAT-07');
    expect(json).toContain('SESSION.STARTED');
    expect(csv).toContain('SESSION.STARTED');
    expect(csv).not.toContain('displayName');
  });
});
