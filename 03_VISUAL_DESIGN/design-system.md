# Design System — Gursha Grade 7 App Creator Challenge

**Document Status:** `PROPOSED` (D002 Hypothesis)  
**Validation Honesty Statement:** All colour tokens, contrast ratios, and Ethiopic typography settings below are **mathematically verified against WCAG 2.1 AA formulas**, but **exact visual appearance remains `UNVALIDATED` until tested physically on Addis Ababa school LCD monitors and projectors** (`08_TESTING/feasibility-test-protocol.md`).

---

## 1. Visual Architecture (60-30-10 Calm Classroom System)
- **60% High-Luminance Cool Neutral Ground:** `#F8FAFC` (`canvas`) prevents glare washout and keeps student attention on the project task and 16×16 pixel grid.
- **30% Structural Surfaces & Ink:** `#FFFFFF` (`surface`), `#EEF2F6` (`surfaceSubtle`), `#CBD5E1` (`borderSubtle`), `#0F172A` (`inkPrimary`), `#334155` (`inkSecondary`). Single elevation level, hairline borders (no nested card boxes, no thick `border-l-4` stripes).
- **10% Restrained Cool Accent & Semantic States:** `#1E40AF` (`accentPrimary`) for primary CTAs and active focus rings (`#1D4ED8`). Semantic states (`success`, `warning`, `error`, `info`) always pair colour with an explicit icon and plain-text label — never hue alone.

---

## 2. WCAG 2.1 AA Contrast Table (Every Text / Background Pair)

Any pair below `4.5:1` (normal text) or `3.0:1` (large text / UI boundary) is **rejected** by `src/design/__tests__/tokens.test.ts`.

| Pair ID | Foreground | Background | Usage | Minimum | Calculated Ratio | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PAIR-01` | `#0F172A` (`inkPrimary`) | `#F8FAFC` (`canvas`) | Normal text | `4.5:1` | `17.11:1` | PASS (AAA) |
| `PAIR-02` | `#0F172A` (`inkPrimary`) | `#FFFFFF` (`surface`) | Normal text | `4.5:1` | `17.85:1` | PASS (AAA) |
| `PAIR-03` | `#334155` (`inkSecondary`) | `#F8FAFC` (`canvas`) | Normal text | `4.5:1` | `9.89:1` | PASS (AAA) |
| `PAIR-04` | `#475569` (`inkMuted`) | `#EEF2F6` (`surfaceSubtle`) | Normal text | `4.5:1` | `6.54:1` | PASS (AA+) |
| `PAIR-05` | `#FFFFFF` (`inkOnDark`) | `#1E40AF` (`accentPrimary`) | Button text | `4.5:1` | `8.72:1` | PASS (AAA) |
| `PAIR-06` | `#FFFFFF` (`inkOnDark`) | `#1E3A8A` (`accentPrimaryHover`) | Hover button | `4.5:1` | `10.35:1` | PASS (AAA) |
| `PAIR-07` | `#1E40AF` (`accentPrimary`) | `#F8FAFC` (`canvas`) | Link / label | `4.5:1` | `8.36:1` | PASS (AAA) |
| `PAIR-08` | `#065F46` (`successText`) | `#ECFDF5` (`successBg`) | Success banner | `4.5:1` | `7.33:1` | PASS (AAA) |
| `PAIR-09` | `#92400E` (`warningText`) | `#FFFBEB` (`warningBg`) | Warning banner | `4.5:1` | `7.09:1` | PASS (AAA) |
| `PAIR-10` | `#991B1B` (`errorText`) | `#FEF2F2` (`errorBg`) | Error alert | `4.5:1` | `7.71:1` | PASS (AAA) |
| `PAIR-11` | `#1E3A8A` (`infoText`) | `#EFF6FF` (`infoBg`) | Info callout | `4.5:1` | `9.45:1` | PASS (AAA) |
| `PAIR-12` | `#64748B` (`borderStrong`) | `#FFFFFF` (`surface`) | Input border | `3.0:1` | `4.76:1` | PASS (AA) |
| `PAIR-13` | `#312E81` (`P01` text) | `#EEF2FF` (`P01` tint) | Card header | `4.5:1` | `10.69:1` | PASS (AAA) |
| `PAIR-14` | `#115E59` (`P02` text) | `#F0FDFA` (`P02` tint) | Card header | `4.5:1` | `7.37:1` | PASS (AAA) |
| `PAIR-15` | `#5B21B6` (`P03` text) | `#F5F3FF` (`P03` tint) | Card header | `4.5:1` | `8.08:1` | PASS (AAA) |
| `PAIR-16` | `#075985` (`P04` text) | `#F0F9FF` (`P04` tint) | Card header | `4.5:1` | `7.34:1` | PASS (AAA) |
| `PAIR-17..20` | `#FFFFFF` | `P01..P04` accents (`#3730A3`, `#0F766E`, `#6D28D9`, `#0369A1`) | Card CTA | `4.5:1` | `5.44:1` – `10.77:1` | PASS (AA+) |

*Rejected during design:* `#64748B` text on `#EEF2F6` (`4.20:1 < 4.5:1` — replaced with `#475569`) and `#0284C7` white-text button (`4.09:1 < 4.5:1` — darkened to `#0369A1` at `5.97:1`).

---

## 3. Colour-Blind-Safe & Elevation Rules
- **No Meaning by Colour Alone:** Every semantic state (`Success` / `Warning` / `Error` / `Info`), project card (`P01`–`P04`), progress step, and toggle control pairs hue with explicit icon glyphs, shape motifs, and plain-text labels. Pixel Studio swatches expose colour names via tooltips and ARIA labels.
- **Elevation Tokens (`src/design/tokens.ts`):** `flat` (`none`), `card` (`0 1px 2px 0 rgba(15, 23, 42, 0.05)`), `dialog` (`0 12px 32px -8px rgba(15, 23, 42, 0.18)`). Maximum 1 elevation level per screen.

---

## 4. Bilingual Typography (English + Amharic Ge'ez)
- **Bundled Locally (D010 — Zero CDNs):**
  - Latin Display & Body: `@fontsource/plus-jakarta-sans` (400, 500, 600, 700)
  - Ethiopic Ge'ez Subset: `@fontsource/noto-sans-ethiopic/ethiopic-{400,600,700}.css`
  - Monospace / Tabular Tokens: `@fontsource/ibm-plex-mono` (400, 500)
- **Minimum Sizes & Line-Height:**
  - Body text minimum: **`16px`** (`1rem`); secondary metadata minimum: **`13px`** (`0.8125rem`).
  - English line-height: `1.6`; **Amharic (Ge'ez) line-height: `1.8`** to prevent vertical clipping of tall fidel glyphs and stacked diacritics.
  - All numeric columns/ratios use `font-variant-numeric: tabular-nums`.

---

## 5. Four Equal-Status Project Identities (`P01`–`P04`)
Every project card uses identical elevation, padding, button sizing, and balanced contrast so **none** appears "featured", "recommended", or "higher-reward":
- **P01 Homework Due Checker:** Indigo (`#3730A3` / `#EEF2FF`) · Motif: *Ruled Notebook Grid* · Icon: Notebook with check mark
- **P02 Pocket-Money Tracker:** Forest Teal (`#0F766E` / `#F0FDFA`) · Motif: *Layered Ledger Bars* · Icon: Savings box / coin stack with `+`
- **P03 Chore Stars:** Royal Plum (`#6D28D9` / `#F5F3FF`) · Motif: *Five-Point Geometric Star* · Icon: Bold 5-point star beside home broom
- **P04 Fare & Shopping Total:** Route Cyan (`#0369A1` / `#F0F9FF`) · Motif: *Woven Market & Route Grid* · Icon: Market basket / minibus badge

---

## 6. Motion Specification (Purpose-Gated + Reduced-Motion)
Every CSS/UI animation must declare one of three valid purposes or be removed:

| Animation | Purpose | Duration & Curve | Reduced-Motion Variant (`prefers-reduced-motion` OR toggle) |
| :--- | :--- | :--- | :--- |
| Active step / card focus shift | **Attention** | `220ms cubic-bezier(0.16, 1, 0.3, 1)` | Instant `0ms` outline/border swap; no translation |
| Intro beat & screen transitions | **Transition** | `240ms cubic-bezier(0.16, 1, 0.3, 1)` | Instant `0ms` cross-swap; beat auto-advance pauses |
| Button press / pixel toggle / save banner | **Feedback** | `140ms cubic-bezier(0.2, 0, 0, 1)` | Instant `0ms` state & icon/text confirmation |

*Banned:* continuous pulsing status dots (`animate-pulse`), idle floating bounces, or decorative shimmer loops.

---

## 6. Component State Matrix
All components in `src/components/ui/` enforce `>= 44×44px` hit targets and cover: `default`, `hover`, `focus-visible`, `active`, `disabled`, `error`, and `loading` where applicable (`Button`, `ProjectCard`, `ProgressIndicator`, `Dialog`, `Tooltip`, `ErrorMessage`, `Navigation`, `PixelIconGrid`, `SaveConfirmation`, `LanguageToggle`, `MuteToggle`, `ReducedMotionToggle`).
