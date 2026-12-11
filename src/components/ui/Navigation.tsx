import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePreferences } from '../../context/PreferencesContext';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { LanguageToggle, MuteToggle, ReducedMotionToggle } from './Toggles';

/**
 * Clean 3-Zone Top Bar Contract:
 * [Brand title, one line] — [Concise nav links] — [1 primary action / PWA install]
 * Accessibility & Language switches live cleanly in the workspace toolbar directly below.
 */
export const Navigation: React.FC = () => {
  const { pathname } = useLocation();
  const { t } = usePreferences();

  const navItems = [
    { to: '/', label: t.navHome },
    { to: '/lesson', label: t.navLesson },
    { to: '/design', label: t.navGallery },
    { to: '/prototype', label: t.navPrototype },
    { to: '/facilitator', label: t.navFacilitator },
  ];

  return (
    <div className="bg-white border-b border-[#CBD5E1]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single-element brand wordmark */}
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
        >
          {t.brandName}
        </Link>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Main Navigation" className="flex items-center gap-5 sm:gap-6 overflow-x-auto">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={[
                  'inline-flex items-center min-h-[44px] text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 px-1',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]',
                  active
                    ? 'border-[#1E40AF] text-[#1E40AF]'
                    : 'border-transparent text-[#334155] hover:text-[#0F172A] hover:border-[#64748B]',
                ].join(' ')}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action / PWA install */}
        <div className="hidden md:flex items-center shrink-0">
          <PWAInstallButton />
        </div>
      </header>

      {/* Workspace Accessibility & Bilingual Preferences Toolbar */}
      <div className="bg-[#EEF2F6] border-t border-[#CBD5E1]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2">
          <p className="text-xs font-semibold text-[#475569]">
            {t.illustrativeBanner}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle />
            <ReducedMotionToggle />
            <MuteToggle />
          </div>
        </div>
      </div>
    </div>
  );
};
