import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '../i18n/translations';
import { translations, type Dictionary } from '../i18n/translations';

interface PreferencesContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  toggleReducedMotion: () => void;
  soundMuted: boolean; // Always defaults to true (sound off by default)
  toggleSoundMuted: () => void;
  t: Dictionary;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem('gursha_pref_lang');
    return saved === 'am' ? 'am' : 'en';
  });

  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('gursha_pref_reduced_motion');
    if (saved === 'true') return true;
    if (saved === 'false') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Sound is strictly OFF / muted by default per Accessibility Spec
  const [soundMuted, setSoundMuted] = useState<boolean>(true);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language === 'am' ? 'am' : 'en';
      document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
    }
  }, [language, reducedMotion]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem('gursha_pref_lang', lang);
    } catch {
      // Ignore storage quota issues in restricted preview environments
    }
  };

  const setReducedMotion = (value: boolean) => {
    setReducedMotionState(value);
    try {
      window.localStorage.setItem('gursha_pref_reduced_motion', value ? 'true' : 'false');
    } catch {
      // Ignore storage quota issues
    }
  };

  return (
    <PreferencesContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage: () => setLanguage(language === 'en' ? 'am' : 'en'),
        reducedMotion,
        setReducedMotion,
        toggleReducedMotion: () => setReducedMotion(!reducedMotion),
        soundMuted,
        toggleSoundMuted: () => setSoundMuted((prev) => !prev),
        t: translations[language],
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
