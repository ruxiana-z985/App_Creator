import React from 'react';
import { Globe, PauseCircle, VolumeX } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';

const baseToggleClasses =
  'inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]';

export const LanguageToggle: React.FC = () => {
  const { language, toggleLanguage, t } = usePreferences();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-pressed={language === 'am'}
      className={`${baseToggleClasses} ${
        language === 'am'
          ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
          : 'bg-white text-[#0F172A] border-[#64748B] hover:bg-[#EEF2F6]'
      }`}
    >
      <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{language === 'en' ? `${t.langEnglish} / አማርኛ` : `አማርኛ / ${t.langEnglish}`}</span>
    </button>
  );
};

export const ReducedMotionToggle: React.FC = () => {
  const { reducedMotion, toggleReducedMotion, t } = usePreferences();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={reducedMotion}
      onClick={toggleReducedMotion}
      className={`${baseToggleClasses} ${
        reducedMotion
          ? 'bg-[#ECFDF5] text-[#065F46] border-[#047857]'
          : 'bg-white text-[#0F172A] border-[#64748B] hover:bg-[#EEF2F6]'
      }`}
    >
      <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {t.reducedMotionLabel}: {reducedMotion ? 'ON' : 'OFF'}
      </span>
    </button>
  );
};

export const MuteToggle: React.FC = () => {
  const { soundMuted, toggleSoundMuted, t } = usePreferences();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={soundMuted}
      onClick={toggleSoundMuted}
      className={`${baseToggleClasses} bg-white text-[#0F172A] border-[#64748B] hover:bg-[#EEF2F6]`}
    >
      <VolumeX className="h-4 w-4 shrink-0 text-[#334155]" aria-hidden="true" />
      <span>{soundMuted ? t.soundOffLabel : t.soundOnLabel}</span>
    </button>
  );
};
