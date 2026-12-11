import { describe, expect, it } from 'vitest';
import type { ProjectId } from '../../design/tokens';
import {
  ICON_IMPORT_STEPS,
  PROJECT_KITS,
  S09_PROGRESS_ITEMS,
  generateOfflineTaskCardsHtml,
  getPredictableIconFilename,
} from '../projectKits';

describe('Stage 8 Project Build Kits (P01–P04) & Offline HTML Bundle', () => {
  const projectIds: ProjectId[] = ['P01', 'P02', 'P03', 'P04'];

  it('defines distinct from-blank build kits, debug challenges, and facilitator keys for P01-P04', () => {
    for (const pid of projectIds) {
      const kit = PROJECT_KITS[pid];
      expect(kit.id).toBe(pid);
      expect(kit.blankProjectName).toMatch(new RegExp(`^${pid}_`));
      expect(kit.aiaStatusNote.en).toContain('UNVERIFIED');
      expect(kit.card1ScreenSteps.en.length).toBeGreaterThanOrEqual(2);
      expect(kit.card1ScreenSteps.am.length).toBeGreaterThanOrEqual(2);
      expect(kit.componentsTable.length).toBeGreaterThanOrEqual(5);
      expect(kit.card2BlockSteps.en.length).toBeGreaterThanOrEqual(2);
      expect(kit.blocksPseudocode).toContain('.Click');
      expect(kit.card3TestScenarios.en.length).toBeGreaterThanOrEqual(2);
      expect(kit.card4DebugChallenge.symptom.en.length).toBeGreaterThan(10);
      expect(kit.card4DebugChallenge.hint.am.length).toBeGreaterThan(5);
      expect(kit.card4DebugChallenge.answerKey.en.length).toBeGreaterThan(10);
    }
  });

  it('generates predictable PNG filenames for MIT App Inventor Screen1.Icon', () => {
    expect(getPredictableIconFilename('P01', 128)).toBe('gursha-p01-icon-128.png');
    expect(getPredictableIconFilename('P04', 96)).toBe('gursha-p04-icon-96.png');
  });

  it('marks icon import steps UNVERIFIED per D005', () => {
    expect(ICON_IMPORT_STEPS).toHaveLength(3);
    expect(ICON_IMPORT_STEPS.every((s) => s.unverifiedTag)).toBe(true);
  });

  it('keeps S09 self-checklist non-competitive (no scores, ranks, timers, or leaderboards)', () => {
    expect(S09_PROGRESS_ITEMS.length).toBe(6);
    const combined = S09_PROGRESS_ITEMS.map((i) => `${i.label.en} ${i.label.am}`).join(' ');
    expect(combined).not.toMatch(/\b(leaderboard|rank|score|percentage|timer|points)\b/i);
  });

  it('generates zero-CDN offline HTML bundle covering all 4 projects cleanly', () => {
    const html = generateOfflineTaskCardsHtml('P02');
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('UNVERIFIED');
    expect(html).toContain('P01_Homework_Checker');
    expect(html).toContain('P02_Pocket_Money');
    expect(html).toContain('P03_Chore_Stars');
    expect(html).toContain('P04_Fare_Shopping_Total');
    // Strictly zero CDN links (D010)
    expect(html).not.toMatch(/https?:\/\//i);
  });
});
