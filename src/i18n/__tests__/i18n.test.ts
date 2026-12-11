import { describe, expect, it } from 'vitest';
import { introBeats, projectCatalog, translate, translations, type Dictionary } from '../translations';

describe('i18n Completeness & Fallback (Stage 5)', () => {
  it('has identical, non-empty keys across English and Amharic catalogs', () => {
    const enKeys = Object.keys(translations.en).sort() as Array<keyof Dictionary>;
    const amKeys = Object.keys(translations.am).sort() as Array<keyof Dictionary>;

    expect(amKeys).toEqual(enKeys);

    for (const key of enKeys) {
      const enVal = translations.en[key];
      const amVal = translations.am[key];

      if (Array.isArray(enVal)) {
        expect(Array.isArray(amVal), `Key "${key}" must be an array in am`).toBe(true);
        expect((amVal as string[]).length, `Array length mismatch on "${key}"`).toBe(enVal.length);
        for (const item of amVal as string[]) {
          expect(item.trim().length, `Empty array item in am.${key}`).toBeGreaterThan(0);
        }
      } else {
        expect(typeof amVal, `Key "${key}" must be string in am`).toBe('string');
        expect((enVal as string).trim().length, `Empty string in en.${key}`).toBeGreaterThan(0);
        expect((amVal as string).trim().length, `Empty string in am.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('has bilingual EN and AM text for all 4 frozen projects and all 3 intro beats', () => {
    expect(Object.keys(projectCatalog).sort()).toEqual(['P01', 'P02', 'P03', 'P04']);
    for (const item of Object.values(projectCatalog)) {
      expect(item.title.en.trim().length).toBeGreaterThan(0);
      expect(item.title.am.trim().length).toBeGreaterThan(0);
      expect(item.summary.en.trim().length).toBeGreaterThan(0);
      expect(item.summary.am.trim().length).toBeGreaterThan(0);
      expect(item.buttonGoal.en.trim().length).toBeGreaterThan(0);
      expect(item.buttonGoal.am.trim().length).toBeGreaterThan(0);
    }

    for (const beat of introBeats) {
      expect(beat.question.en.trim().length).toBeGreaterThan(0);
      expect(beat.question.am.trim().length).toBeGreaterThan(0);
      expect(beat.caption.en.trim().length).toBeGreaterThan(0);
      expect(beat.caption.am.trim().length).toBeGreaterThan(0);
    }
  });

  it('falls back to English when translate receives an invalid language key', () => {
    // @ts-expect-error testing runtime fallback for unsupported locale
    expect(translate('fr', 's01Title')).toBe(translations.en.s01Title);
  });
});
