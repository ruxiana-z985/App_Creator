import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  DESIGN_SYSTEM_STATUS,
  colors,
  getContrastRatio,
  motion,
  projectThemes,
  wcagAuditPairs,
  type ProjectId,
} from '../design/tokens';
import { usePreferences } from '../context/PreferencesContext';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { PixelIconGrid } from '../components/ui/PixelIconGrid';
import { ProgressIndicator } from '../components/ui/ProgressIndicator';
import { ProjectCard } from '../components/ui/ProjectCard';
import { SaveConfirmation } from '../components/ui/SaveConfirmation';
import { LanguageToggle, MuteToggle, ReducedMotionToggle } from '../components/ui/Toggles';
import { Tooltip } from '../components/ui/Tooltip';
import { projectCatalog } from '../i18n/translations';

const allSelectableHexes: Array<{ label: string; hex: string }> = [
  { label: 'Ink Primary (#0F172A)', hex: colors.inkPrimary },
  { label: 'Ink Secondary (#334155)', hex: colors.inkSecondary },
  { label: 'Ink Muted (#475569)', hex: colors.inkMuted },
  { label: 'White (#FFFFFF)', hex: colors.surface },
  { label: 'Canvas Ground (#F8FAFC)', hex: colors.canvas },
  { label: 'Subtle Surface (#EEF2F6)', hex: colors.surfaceSubtle },
  { label: 'Primary Cobalt (#1E40AF)', hex: colors.accentPrimary },
  { label: 'Success Text (#065F46)', hex: colors.successText },
  { label: 'Success Surface (#ECFDF5)', hex: colors.successBg },
  { label: 'Warning Text (#92400E)', hex: colors.warningText },
  { label: 'Warning Surface (#FFFBEB)', hex: colors.warningBg },
  { label: 'Error Text (#991B1B)', hex: colors.errorText },
  { label: 'Error Surface (#FEF2F2)', hex: colors.errorBg },
  { label: 'P01 Indigo (#3730A3)', hex: projectThemes.P01.accent },
  { label: 'P02 Teal (#0F766E)', hex: projectThemes.P02.accent },
  { label: 'P03 Plum (#6D28D9)', hex: projectThemes.P03.accent },
  { label: 'P04 Cyan (#0369A1)', hex: projectThemes.P04.accent },
];

export const DesignGalleryPage: React.FC = () => {
  const { language, reducedMotion, t } = usePreferences();

  // Live Contrast Checker State
  const [fgHex, setFgHex] = useState<string>(colors.inkPrimary);
  const [bgHex, setBgHex] = useState<string>(colors.canvas);
  const liveRatio = getContrastRatio(fgHex, bgHex);
  const passesNormalAA = liveRatio >= 4.5;
  const passesLargeAA = liveRatio >= 3.0;

  // Component Demo States
  const [selectedDemoProject, setSelectedDemoProject] = useState<ProjectId>('P01');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [demoGrid, setDemoGrid] = useState<string[][]>(() =>
    projectCatalog.P01.starterSketch.map((r) => [...r])
  );
  const [motionDemoActive, setMotionDemoActive] = useState<'attention' | 'transition' | 'feedback' | null>(null);

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-12">
      {/* Header & Honest D002 Status */}
      <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-4">
        <p className="font-mono text-xs font-semibold text-[#1E40AF]">
          D002 DESIGN SYSTEM GALLERY · STATUS: {DESIGN_SYSTEM_STATUS}
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] [text-wrap:balance]">
          {language === 'am'
            ? 'የጉርሻ የዲዛይን ሥርዓት እና የWCAG AA ማረጋገጫ'
            : 'Gursha Accessible Design System & Component Gallery'}
        </h1>
        <p className="max-w-3xl text-base text-[#334155]">
          Exact colour and Ethiopic typography values are a D002 hypothesis. Mathematical contrast checks pass WCAG 2.1 AA below, and remain{' '}
          <strong>UNVALIDATED until tested physically on school LCD monitors</strong>.
        </p>
      </section>

      {/* 1. Live Contrast Checker & Full Pair Audit */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#0F172A]">1. Live WCAG 2.1 AA Contrast Checker</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm font-semibold text-[#0F172A]">
                Foreground Token
                <select
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-[8px] border border-[#64748B] bg-white px-3 text-sm text-[#0F172A]"
                >
                  {allSelectableHexes.map((item) => (
                    <option key={`fg-${item.hex}`} value={item.hex}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-[#0F172A]">
                Background Token
                <select
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-[8px] border border-[#64748B] bg-white px-3 text-sm text-[#0F172A]"
                >
                  {allSelectableHexes.map((item) => (
                    <option key={`bg-${item.hex}`} value={item.hex}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div
              className="rounded-[10px] border border-[#CBD5E1] p-6 space-y-2"
              style={{ backgroundColor: bgHex, color: fgHex }}
            >
              <p className="text-xl font-bold">
                Sample Heading · የሙከራ ርዕስ (20px Bold)
              </p>
              <p className="text-base leading-[1.7]">
                Body preview at 16px: Grade 7 students build a working Button.Click app. · ተማሪዎች የሚሰራ መተግበሪያ ይገነባሉ።
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                Ratio: {liveRatio.toFixed(2)}:1
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  passesNormalAA ? 'text-[#065F46]' : 'text-[#991B1B]'
                }`}
              >
                {passesNormalAA ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                Normal Text (≥4.5:1): {passesNormalAA ? 'PASS' : 'REJECT'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  passesLargeAA ? 'text-[#065F46]' : 'text-[#991B1B]'
                }`}
              >
                {passesLargeAA ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                Large / UI (≥3.0:1): {passesLargeAA ? 'PASS' : 'REJECT'}
              </span>
            </div>
          </div>

          <div className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 overflow-x-auto">
            <h3 className="text-base font-bold text-[#0F172A] mb-3">
              Registered Token Pair Audit ({wcagAuditPairs.length} pairs)
            </h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-[#475569]">
                  <th className="py-2 pr-3 font-semibold">Pair</th>
                  <th className="py-2 pr-3 font-semibold">Hexes</th>
                  <th className="py-2 pr-3 font-semibold">Ratio</th>
                  <th className="py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {wcagAuditPairs.map((pair) => {
                  const ratio = getContrastRatio(pair.fg, pair.bg);
                  const ok = ratio >= pair.minimumRatio;
                  return (
                    <tr key={pair.id}>
                      <td className="py-2 pr-3 text-[#0F172A] font-medium">{pair.label}</td>
                      <td className="py-2 pr-3 font-mono text-[#475569]">
                        {pair.fg} / {pair.bg}
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums text-[#0F172A]">
                        {ratio.toFixed(2)}:1
                      </td>
                      <td className="py-2">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            ok ? 'text-[#065F46]' : 'text-[#991B1B]'
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {ok ? 'AA PASS' : 'REJECT'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Bilingual Typography Scale (EN + Locally Bundled Noto Sans Ethiopic) */}
      <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">
          2. Bilingual Typography (Local Noto Sans Ethiopic + Plus Jakarta Sans)
        </h2>
        <p className="text-sm text-[#475569]">
          Zero external CDNs (D010). Minimum body size is 16px with 1.8 line-height for Ethiopic script. Check below for zero missing-glyph boxes.
        </p>
        <div className="divide-y divide-[#EEF2F6]">
          <div className="py-3">
            <span className="font-mono text-xs text-[#475569]">36px Display · Bold · line-height 1.3</span>
            <p className="text-3xl font-bold text-[#0F172A] leading-[1.3]">
              Design Your Icon · የመተግበሪያ ምልክትዎን ይሳሉ
            </p>
          </div>
          <div className="py-3">
            <span className="font-mono text-xs text-[#475569]">22px Section · Bold · line-height 1.35</span>
            <p className="text-[22px] font-bold text-[#0F172A] leading-[1.35]">
              Homework, Pocket Money, Chores, Fare · የቤት ስራ፣ የኪስ ገንዘብ፣ ኮከቦች፣ ድምር
            </p>
          </div>
          <div className="py-3">
            <span className="font-mono text-xs text-[#475569]">16px Body · Regular · EN 1.6 / AM 1.8</span>
            <p className="text-base text-[#334155] leading-[1.8]">
              Every Grade 7 student picks one real problem, designs a 16×16 pixel icon, and programs a working Button.Click event.
              <br />
              እያንዳንዱ የ7ኛ ክፍል ተማሪ አንድ እውነተኛ ችግር ይመርጣል፣ 16×16 ምልክት ይስላል፣ እና የሚሰራ Button.Click ይገነባል።
            </p>
          </div>
          <div className="py-3">
            <span className="font-mono text-xs text-[#475569]">13px Metadata Minimum · IBM Plex Mono Tabular</span>
            <p className="font-mono text-[13px] tabular-nums text-[#475569]">
              LRN-ADDIS-DEMO-SEAT-07 · 512×512 PNG · 20/20 AA Pairs Verified
            </p>
          </div>
        </div>
      </section>

      {/* 3. Four Equal-Status Project Cards (P01-P04) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">
          3. Project Cards (P01–P04 Equal Visual Weight + States)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(['P01', 'P02', 'P03', 'P04'] as ProjectId[]).map((pid) => (
            <ProjectCard
              key={pid}
              projectId={pid}
              selected={selectedDemoProject === pid}
              onSelect={setSelectedDemoProject}
              actionLabel={t.s03SelectButton}
            />
          ))}
        </div>
        <div className="max-w-md pt-2">
          <p className="text-xs font-mono text-[#475569] mb-2">Disabled Card State Preview:</p>
          <ProjectCard
            projectId="P01"
            disabled
            onSelect={() => {}}
            actionLabel="Disabled State"
          />
        </div>
      </section>

      {/* 4. Interactive Components & All States */}
      <section className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 space-y-8">
        <h2 className="text-2xl font-bold text-[#0F172A]">
          4. UI Components & States (Default / Hover / Focus / Active / Disabled / Error / Loading)
        </h2>

        {/* Buttons */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">Buttons (≥44px target height)</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary Default</Button>
            <Button variant="secondary">Secondary Default</Button>
            <Button variant="ghost">Ghost Default</Button>
            <Button variant="danger">Danger Action</Button>
            <Button variant="primary" loading>Loading State</Button>
            <Button variant="primary" disabled>Disabled Primary</Button>
            <Button variant="secondary" disabled>Disabled Secondary</Button>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">Accessibility & Language Toggles</h3>
          <div className="flex flex-wrap gap-3">
            <LanguageToggle />
            <ReducedMotionToggle />
            <MuteToggle />
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">Progress Indicator</h3>
          <ProgressIndicator steps={t.stepLabels} currentStepIndex={2} />
        </div>

        {/* Dialog & Tooltip */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">Dialog & Tooltip</h3>
          <div className="flex flex-wrap gap-4">
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              Open Accessible Dialog
            </Button>
            <Tooltip text="Explains tool purpose cleanly on hover or keyboard focus.">
              <Button variant="ghost">Hover or Focus for Tooltip</Button>
            </Tooltip>
          </div>
          <Dialog
            open={dialogOpen}
            title="Accessible Modal Dialog"
            description="Press Escape or click the 44px close button to dismiss."
            onClose={() => setDialogOpen(false)}
          >
            <p className="text-sm text-[#334155]">
              Dialogs use high-contrast text, generous padding, and never trap keyboard navigation.
            </p>
          </Dialog>
        </div>

        {/* Error, Warning, Info & Save Confirmation */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">Messages & Save Confirmation (Icon + Text, Never Hue Alone)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ErrorMessage
              severity="error"
              title="Error State Example"
              message="Please type a valid cohort code (at least 3 characters)."
              actionLabel="Use Demo Code"
              onAction={() => {}}
            />
            <ErrorMessage
              severity="warning"
              title="Warning State Example"
              message="Paint at least 4 pixels before exporting your PNG."
            />
          </div>
          <SaveConfirmation
            title="Save Confirmation Example"
            description="gursha-P01-icon-512.png saved locally to Downloads."
            downloadLabel="Download 96×96 Compact PNG"
            onDownloadAgain={() => {}}
          />
        </div>

        {/* Motion Purpose Spec */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            Motion Purpose Demo (Current Reduced Motion: {reducedMotion ? 'ON — 0ms instant' : 'OFF'})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['attention', 'transition', 'feedback'] as const).map((purpose) => {
              const spec = motion.purposes[purpose];
              const isActive = motionDemoActive === purpose;
              return (
                <div
                  key={purpose}
                  className={[
                    'rounded-[10px] border p-4 bg-[#F8FAFC]',
                    isActive ? 'border-[#1E40AF] ring-2 ring-[#1D4ED8]' : 'border-[#CBD5E1]',
                    reducedMotion
                      ? 'transition-none'
                      : 'transition-all duration-200 ease-out',
                    isActive && !reducedMotion && purpose === 'transition' ? '-translate-y-1' : '',
                    isActive && !reducedMotion && purpose === 'feedback' ? 'scale-[0.98]' : '',
                  ].join(' ')}
                >
                  <p className="text-sm font-bold capitalize text-[#0F172A]">{purpose}</p>
                  <p className="mt-1 text-xs text-[#475569]">{spec.description}</p>
                  <p className="mt-2 font-mono text-xs text-[#334155]">
                    {reducedMotion ? '0ms (reduced)' : `${spec.durationMs}ms`}
                  </p>
                  <div className="mt-3">
                    <Button
                      variant="secondary"
                      onClick={() => setMotionDemoActive(isActive ? null : purpose)}
                    >
                      Trigger {purpose}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Icon Grid Component */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0F172A]">Pixel Icon Grid Component (Interactive)</h3>
          <PixelIconGrid
            projectId="P01"
            grid={demoGrid}
            onChange={setDemoGrid}
            starterSketch={projectCatalog.P01.starterSketch}
          />
        </div>
      </section>
    </main>
  );
};
