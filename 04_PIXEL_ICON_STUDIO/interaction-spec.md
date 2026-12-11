# Pixel Icon Studio — Interaction Specification (`S05` & `S06`)

**Status:** `PROPOSED` (Implementation `EXISTING` locally; Grid Size & Visual Comfort `UNVALIDATED` on physical Grade 7 school hardware)  
**Governing Decisions:** `D001`, `D002`, `D009`, `D010`  
**Related Requirements:** `REQ-004`, `REQ-011`, `REQ-012`, `REQ-014`, `REQ-020`

---

## 1. Purpose & Scope Boundaries
The Pixel Icon Studio (`S05` edit + `S06` preview/save/export) exists for one concrete engineering goal in the Grade 7 lesson: helping each student create a bold, readable app icon that visually represents their chosen `Button.Click` project (`P01`–`P04`) and imports cleanly into MIT App Inventor `Screen1.Icon`.

**Explicitly Out of Scope (Purposeful Discipline):**
- No social sharing, public class gallery, likes, voting, badges, or leaderboards.
- No animation frames, layers, filters, flood-fill buckets, or unrelated pixel-game mechanics that consume build time.

---

## 2. Grid Size Decision (`UNVALIDATED`)
- **Proposed Grid Dimensions:** **16 × 16** (256 discrete pixels).
- **Rationale vs. 32 × 32:**
  1. **Time budget:** Within a single Grade 7 lab period, S05–S06 target duration is ~6–8 minutes so most time goes to MIT App Inventor blocks (`S08`). Painting 256 squares gives clear recognizable silhouettes (notebook, coin box, star, market basket) without tedious 1,024-cell precision work.
  2. **Target size & mouse/touch comfort:** On a 384 px–448 px CSS canvas, each cell spans **24–28 CSS px**, making drag-painting with school optical mice or touchpads dependable without misclicks.
  3. **Legibility at phone scale:** Coarse 16×16 shapes remain distinguishable when viewed at `48×48` phone-launcher size (`S06`).
  4. **Payload budget:** Serialized 16×16 matrix JSON stays ~1.5 KB (well inside the 64 KB `MAX_ASSET_BYTE_SIZE`).
- **Validation Status:** `UNVALIDATED` until observed with Grade 7 learners in an Addis Ababa classroom pilot.

---

## 3. Colour Palette Specification (`D002`)
- **Palette Size:** **8 curated swatches per project** (exact hex tokens defined in `src/design/tokens.ts` -> `projectThemes[projectId].studioPalette`).
- **Composition per Project:**
  1. High-contrast dark ink (`#0F172A` or `#1E1B4B`)
  2. **Chosen Project Primary Accent** (`#3730A3` Indigo for `P01`, `#0F766E` Teal for `P02`, `#6D28D9` Plum for `P03`, `#0369A1` Cyan for `P04`) — pre-selected as initial brush colour so the project's identity carries directly from `S04`
  3. Secondary crisp accent / highlight
  4. Success / semantic supporting hue
  5. Warm contrast highlight (gold / ochre / clay)
  6. Mid neutral grey
  7. Soft project tint
  8. Paper white (`#FFFFFF`)
- **Accessibility Rule:** Every swatch is paired with bilingual English + Amharic tooltip text and `aria-label` so meaning never depends solely on colour vision. Minimum swatch touch target is `>= 44 px` height.

---

## 4. Toolset & Behaviours
| Tool | Control Label (EN) | Behaviour | Guardrails |
| :--- | :--- | :--- | :--- |
| **Draw (Paint)** | `Paint` | Applies selected palette swatch to cell(s) under pointer/cursor. | Active by default; single stroke across drag counts as one Undo snapshot. |
| **Erase** | `Erase` | Clears painted cell back to transparent (`''`). | Distinct icon + label + `aria-pressed` state. |
| **Undo** | `Undo` | Restores previous grid snapshot from bounded history stack (`max = 40`). | Disabled cleanly when undo stack is empty; keyboard `Ctrl/Cmd+Z`. |
| **Redo** | `Redo` | Re-applies last undone snapshot from redo stack (`max = 40`). | Disabled cleanly when redo stack is empty; cleared on new edit; keyboard `Ctrl/Cmd+Y` or `Ctrl/Cmd+Shift+Z`. |
| **Reset** | `Reset` | Clears all 256 cells to blank transparent **only after confirmation dialog**. | Opens accessible `<Dialog>` asking to confirm reset; Cancel preserves grid unchanged; confirmed Reset pushes an Undo snapshot so even a confirmed clear is recoverable. |
| **Starter Sketch** | `Load Starter Sketch` | Loads project-appropriate 16×16 starter silhouette for `P01`–`P04` as a single Undo-able action. | Optional scaffold; never overwrites without Undo history. |
| **Guide Grid** | `Show Guide Grid` | Toggles crisp 1 px internal cell borders on the `<canvas>`. | Visual aid only; omitted from exported PNG bytes. |
| **Save Icon** | `Save icon` | Forces immediate persistence of draft + saved flag to `project_asset` with visible confirmation or Retry error banner. | Preserves in-memory canvas on write failure. |
| **Preview** | `Preview & Export Icon` (`S06`) | Enforces minimum 4 painted pixels, renders `48×48` / `96×96` / `128×128` launcher previews, offers `Looks good, save` & `Keep editing`. | Returns student to S05 intact on `Keep editing`. |

---

## 5. HTML `<canvas>` Model-View Separation & Input Support
1. **Pure Model (`src/models/pixelGridModel.ts`):** Immutable state transitions (`createEmptyGrid`, `paintCell`, `eraseCell`, `applyBatchEdits`, `undo`, `redo`, `reset`, `loadStarter`, `pushUndoSnapshot`), zero DOM/React dependencies, fully unit-tested.
2. **Thin Canvas Renderer (`src/components/ui/PixelIconCanvas.tsx`):** Draws checkerboard transparency, painted swatches, optional guide grid, and active keyboard focus cursor directly onto an HTML `<canvas>` (`imageSmoothingEnabled = false`).
3. **Mouse & Touch Input:** `onPointerDown`, `onPointerMove`, `onPointerUp`, `touch-action: none` map `(clientX, clientY)` relative to canvas bounds directly to exact `(row, col)` coordinates in `[0..15]`.
4. **Full Keyboard Input:** Focusable `<canvas tabIndex={0}>` supports `ArrowUp/Down/Left/Right`, `Home/End`, `Space`/`Enter` (paint or erase current cell), `Backspace`/`Delete` (erase cell), and `Ctrl/Cmd+Z` / `Ctrl/Cmd+Y` (Undo/Redo), paired with an `aria-live="polite"` status region announcing cursor row, column, and cell colour.
