/**
 * Gursha Grade 7 App Creator Challenge — Central Design Tokens (D002 Hypothesis)
 *
 * HONESTY NOTICE: Exact colour values and Ethiopic typography sizing are a
 * D002 design hypothesis. They pass mathematical WCAG 2.1 AA contrast checks,
 * but remain UNVALIDATED until physically tested on target Addis Ababa school
 * monitors and projectors.
 */

export const DESIGN_SYSTEM_STATUS = 'UNVALIDATED_ON_SCHOOL_MONITORS' as const;

export const colors = {
  // 60% Dominant High-Luminance Cool Neutral Canvas
  canvas: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#EEF2F6',
  surfacePressed: '#E2E8F0',

  // Ink / Text Hierarchy (strictly cool slate, high contrast)
  inkPrimary: '#0F172A',
  inkSecondary: '#334155',
  inkMuted: '#475569',
  inkOnDark: '#FFFFFF',

  // Borders & Focus Rings
  borderSubtle: '#CBD5E1',
  borderStrong: '#64748B',
  focusRing: '#1D4ED8',

  // 10% Restrained Cool Primary Accent
  accentPrimary: '#1E40AF',
  accentPrimaryHover: '#1E3A8A',
  accentPrimaryActive: '#172554',
  accentSoft: '#EFF6FF',

  // Semantic States (always paired with icon + text label, never hue alone)
  successBg: '#ECFDF5',
  successBorder: '#047857',
  successText: '#065F46',

  warningBg: '#FFFBEB',
  warningBorder: '#B45309',
  warningText: '#92400E',

  errorBg: '#FEF2F2',
  errorBorder: '#B91C1C',
  errorText: '#991B1B',

  infoBg: '#EFF6FF',
  infoBorder: '#1D4ED8',
  infoText: '#1E3A8A',

  // Disabled state tokens (documented intentionally; exempted per WCAG 1.4.3 for inactive controls, kept readable)
  disabledBg: '#E2E8F0',
  disabledText: '#475569',
} as const;

export const typography = {
  fontFamilySans: "'Plus Jakarta Sans', 'Noto Sans Ethiopic', system-ui, -apple-system, sans-serif",
  fontFamilyEthiopic: "'Noto Sans Ethiopic', 'Plus Jakarta Sans', system-ui, sans-serif",
  fontFamilyMono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace",
  sizes: {
    xs: '0.8125rem',   // 13px minimum metadata
    sm: '0.9375rem',   // 15px secondary body
    base: '1rem',      // 16px base body (minimum readable body)
    lg: '1.125rem',    // 18px lead / card title
    xl: '1.375rem',    // 22px section heading
    '2xl': '1.75rem',  // 28px screen title
    '3xl': '2.25rem',  // 36px hero headline
  },
  lineHeights: {
    latinBody: '1.6',
    ethiopicBody: '1.8', // Extra vertical breathing room for Ge'ez ascenders/descenders
    heading: '1.3',
  },
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const spacing = {
  px4: '4px',
  px8: '8px',
  px12: '12px',
  px16: '16px',
  px24: '24px',
  px32: '32px',
  px48: '48px',
  minTouchTargetPx: 44, // Hard WCAG / classroom touch & mouse target floor
} as const;

export const radii = {
  sm: '6px',
  md: '10px',
  lg: '14px',
  full: '9999px',
} as const;

export const elevation = {
  flat: 'none',
  card: '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
  dialog: '0 12px 32px -8px rgba(15, 23, 42, 0.18)',
} as const;

/**
 * Motion tokens (D001 & Accessibility Spec):
 * Every animation MUST belong to one of three explicit purposes:
 * - attention: subtly guides eye to next required step (no continuous pulsing)
 * - transition: explains spatial state change between beats or steps
 * - feedback: confirms an explicit user action (button press, pixel paint, save)
 */
export const motion = {
  purposes: {
    attention: {
      durationMs: 220,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      reducedDurationMs: 0,
      description: 'Single-pass subtle elevation/outline shift to direct focus without continuous loop.',
    },
    transition: {
      durationMs: 240,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      reducedDurationMs: 0,
      description: 'Calm opacity/slide micro-shift between intro beats or screen steps.',
    },
    feedback: {
      durationMs: 140,
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
      reducedDurationMs: 0,
      description: 'Immediate tactile confirmation (<200ms) on button press or pixel toggle.',
    },
  },
  // D001 configurable intro beat durations (ms) — never hardcoded to 90s; tuned via pilot
  introBeatDurationsMs: {
    beat1Spark: 14000,
    beat2Purpose: 18000,
    beat3Action: 16000,
  },
} as const;

export type ProjectId = 'P01' | 'P02' | 'P03' | 'P04';

export interface ProjectTheme {
  id: ProjectId;
  accent: string;
  accentTextOnTint: string;
  tintBg: string;
  border: string;
  motifName: string;
  iconDirection: string;
  studioPalette: ReadonlyArray<{ hex: string; nameEn: string; nameAm: string }>;
}

/**
 * Four distinct, equal-status visual identities (P01-P04).
 * Balanced saturation and luminance so none appears "better", "featured", or "rewarded".
 */
export const projectThemes: Record<ProjectId, ProjectTheme> = {
  P01: {
    id: 'P01',
    accent: '#3730A3',
    accentTextOnTint: '#312E81',
    tintBg: '#EEF2FF',
    border: '#6366F1',
    motifName: 'Ruled Notebook Grid',
    iconDirection: 'Open notebook or clipboard with a crisp check stroke',
    studioPalette: [
      { hex: '#0F172A', nameEn: 'Ink Black', nameAm: 'ጥቁር ቀለም' },
      { hex: '#3730A3', nameEn: 'Notebook Indigo', nameAm: 'ሰማያዊ ደብተር' },
      { hex: '#1D4ED8', nameEn: 'Cobalt Blue', nameAm: 'ሰማያዊ' },
      { hex: '#047857', nameEn: 'Check Green', nameAm: 'አረንጓዴ' },
      { hex: '#B45309', nameEn: 'Pencil Amber', nameAm: 'ቢጫ' },
      { hex: '#475569', nameEn: 'Slate Grey', nameAm: 'ግራጫ' },
      { hex: '#E2E8F0', nameEn: 'Page Mist', nameAm: 'ፈዛዛ ግራጫ' },
      { hex: '#FFFFFF', nameEn: 'Paper White', nameAm: 'ነጭ' },
    ],
  },
  P02: {
    id: 'P02',
    accent: '#0F766E',
    accentTextOnTint: '#115E59',
    tintBg: '#F0FDFA',
    border: '#14B8A6',
    motifName: 'Layered Ledger Bars',
    iconDirection: 'Savings box or stacked coins with a bold plus symbol',
    studioPalette: [
      { hex: '#0F172A', nameEn: 'Ledger Ink', nameAm: 'ጥቁር' },
      { hex: '#0F766E', nameEn: 'Forest Teal', nameAm: 'አረንጓዴ ሰማያዊ' },
      { hex: '#047857', nameEn: 'Birr Emerald', nameAm: 'አረንጓዴ' },
      { hex: '#B45309', nameEn: 'Coin Gold', nameAm: 'ወርቃማ' },
      { hex: '#9A3412', nameEn: 'Clay Terracotta', nameAm: 'ሸክላ' },
      { hex: '#475569', nameEn: 'Slate', nameAm: 'ግራጫ' },
      { hex: '#CCFBF1', nameEn: 'Mint Tint', nameAm: 'ፈዛዛ አረንጓዴ' },
      { hex: '#FFFFFF', nameEn: 'Clean White', nameAm: 'ነጭ' },
    ],
  },
  P03: {
    id: 'P03',
    accent: '#6D28D9',
    accentTextOnTint: '#5B21B6',
    tintBg: '#F5F3FF',
    border: '#8B5CF6',
    motifName: 'Five-Point Geometric Star',
    iconDirection: 'Bold geometric star or home broom beside a single bright star',
    studioPalette: [
      { hex: '#1E1B4B', nameEn: 'Deep Plum Ink', nameAm: 'ጠቆር ያለ ሐምራዊ' },
      { hex: '#6D28D9', nameEn: 'Royal Plum', nameAm: 'ሐምራዊ' },
      { hex: '#B45309', nameEn: 'Star Ochre', nameAm: 'ቢጫ ወርቅ' },
      { hex: '#0369A1', nameEn: 'Water Blue', nameAm: 'ውሃ ሰማያዊ' },
      { hex: '#047857', nameEn: 'Leaf Green', nameAm: 'ቅጠል አረንጓዴ' },
      { hex: '#475569', nameEn: 'Stone Grey', nameAm: 'ግራጫ' },
      { hex: '#EDE9FE', nameEn: 'Soft Lavender', nameAm: 'ፈዛዛ ሐምራዊ' },
      { hex: '#FFFFFF', nameEn: 'Chalk White', nameAm: 'ነጭ' },
    ],
  },
  P04: {
    id: 'P04',
    accent: '#0369A1',
    accentTextOnTint: '#075985',
    tintBg: '#F0F9FF',
    border: '#0284C7',
    motifName: 'Woven Market & Route Grid',
    iconDirection: 'Woven basket silhouette or minibus front with a price tag mark',
    studioPalette: [
      { hex: '#0F172A', nameEn: 'Asphalt Ink', nameAm: 'ጥቁር' },
      { hex: '#0369A1', nameEn: 'Route Cyan', nameAm: 'ሰማያዊ' },
      { hex: '#9A3412', nameEn: 'Basket Clay', nameAm: 'ቡናማ ቀይ' },
      { hex: '#B45309', nameEn: 'Taxi Ochre', nameAm: 'ቢጫ' },
      { hex: '#047857', nameEn: 'Market Green', nameAm: 'አረንጓዴ' },
      { hex: '#475569', nameEn: 'Steel Grey', nameAm: 'ግራጫ' },
      { hex: '#E0F2FE', nameEn: 'Sky Mist', nameAm: 'ፈዛዛ ሰማያዊ' },
      { hex: '#FFFFFF', nameEn: 'Clean White', nameAm: 'ነጭ' },
    ],
  },
};

// --- WCAG 2.1 Contrast Utilities ---

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export interface ContrastPairSpec {
  id: string;
  label: string;
  fg: string;
  bg: string;
  minimumRatio: number; // 4.5 for normal text, 3.0 for large text / UI borders
  usage: 'normal-text' | 'large-text' | 'ui-boundary';
}

export const wcagAuditPairs: ReadonlyArray<ContrastPairSpec> = [
  { id: 'PAIR-01', label: 'Primary ink on canvas ground', fg: colors.inkPrimary, bg: colors.canvas, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-02', label: 'Primary ink on white surface', fg: colors.inkPrimary, bg: colors.surface, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-03', label: 'Secondary ink on canvas ground', fg: colors.inkSecondary, bg: colors.canvas, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-04', label: 'Muted ink on subtle surface', fg: colors.inkMuted, bg: colors.surfaceSubtle, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-05', label: 'White ink on primary button', fg: colors.inkOnDark, bg: colors.accentPrimary, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-06', label: 'White ink on primary hover', fg: colors.inkOnDark, bg: colors.accentPrimaryHover, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-07', label: 'Primary accent text on canvas', fg: colors.accentPrimary, bg: colors.canvas, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-08', label: 'Success text on success surface', fg: colors.successText, bg: colors.successBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-09', label: 'Warning text on warning surface', fg: colors.warningText, bg: colors.warningBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-10', label: 'Error text on error surface', fg: colors.errorText, bg: colors.errorBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-11', label: 'Info text on info surface', fg: colors.infoText, bg: colors.infoBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-12', label: 'Strong UI input border on white', fg: colors.borderStrong, bg: colors.surface, minimumRatio: 3.0, usage: 'ui-boundary' },
  { id: 'PAIR-13', label: 'P01 accent text on P01 tint', fg: projectThemes.P01.accentTextOnTint, bg: projectThemes.P01.tintBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-14', label: 'P02 accent text on P02 tint', fg: projectThemes.P02.accentTextOnTint, bg: projectThemes.P02.tintBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-15', label: 'P03 accent text on P03 tint', fg: projectThemes.P03.accentTextOnTint, bg: projectThemes.P03.tintBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-16', label: 'P04 accent text on P04 tint', fg: projectThemes.P04.accentTextOnTint, bg: projectThemes.P04.tintBg, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-17', label: 'White ink on P01 accent', fg: colors.inkOnDark, bg: projectThemes.P01.accent, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-18', label: 'White ink on P02 accent', fg: colors.inkOnDark, bg: projectThemes.P02.accent, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-19', label: 'White ink on P03 accent', fg: colors.inkOnDark, bg: projectThemes.P03.accent, minimumRatio: 4.5, usage: 'normal-text' },
  { id: 'PAIR-20', label: 'White ink on P04 accent', fg: colors.inkOnDark, bg: projectThemes.P04.accent, minimumRatio: 4.5, usage: 'normal-text' },
];
