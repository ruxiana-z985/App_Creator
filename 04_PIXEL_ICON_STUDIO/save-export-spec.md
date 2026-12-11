# Pixel Icon Studio — Save, Recovery & PNG Export Specification

**Status:** `PROPOSED DATA CONTRACT` (App Inventor PNG import remains `UNVERIFIED` until Stage 8 / `D005` school-PC verification)  
**Governing Decisions:** `D005`, `D009`, `D010`  
**Related Requirements:** `REQ-012`, `REQ-015`, `REQ-016`, `REQ-020`

---

## 1. Local Autosave & Crash Recovery (`D009`)
1. **Short-Debounce Working Autosave:** Any mutation in the pure `PixelGridModel` (paint, erase, undo, redo, reset, starter sketch) triggers a debounced local save (**`250 ms`**) into IndexedDB (`GurshaSessionDB.project_asset`).
2. **Immediate Flush Guards:** On `Keep editing`, `Preview`, `Back`, `beforeunload`, `visibilitychange` (`hidden`), or component unmount, any pending debounced write flushes synchronously/immediately so accidental navigation, refresh, or browser crash does not drop recent strokes.
3. **No Silent Discard:** If Dexie/IndexedDB throws or rejects during autosave or explicit save:
   - The in-memory `PixelGridModel` remains **100% untouched**.
   - A visible error banner (`ErrorMessage`, `severity="error"`) explains that saving failed locally and provides a prominent **"Retry Save"** control.
   - Event `icon_save_failed` is appended (non-blocking).

---

## 2. Proposed `project_asset` Data Contract
Until Stage 8 / physical hardware tests prove MIT App Inventor's `Screen1.Icon` uploader accepts this output cleanly, the following record shape is designated a **PROPOSED data contract**:

| Field | Type | Description | Constraints |
| :--- | :--- | :--- | :--- |
| `project_id` | `'P01' \| 'P02' \| 'P03' \| 'P04'` | Chosen student project | Required |
| `asset_id` | `string` | Unique local asset identifier (`AST-${sessionId}`) | Required |
| `format` | `'image/png'` | Primary exported binary image format (`grid JSON` stored alongside in `pixel_grid_json`) | Literal `'image/png'` |
| `width` | `number` | Exported PNG width in pixels (default **`128`**) | Positive integer (`96`, `128`, or `512`) |
| `height` | `number` | Exported PNG height in pixels (default **`128`**) | Equals `width` |
| `created_in` | `'pixel_icon_studio'` | Originating module identifier | Constant `'pixel_icon_studio'` |
| `saved` | `boolean` | `true` once explicit Save (`S05` / `S06`) succeeds; draft autosaves preserve last saved flag or `false` until explicit confirmation | Boolean |
| `byte_size` | `number` | Combined serialized PNG + grid JSON byte size | **Enforced ceiling: `<= 65536` bytes (64 KB)** |
| `created_at` | `string` | UTC ISO-8601 creation/update timestamp | Strict ISO datetime |
| `pixel_grid_json` | `string` | Re-editable `16 × 16` string hex matrix JSON (`''` = transparent) | Validated 16×16 matrix |

---

## 3. Max Asset Size Guardrail
- **`MAX_ASSET_BYTE_SIZE = 65536` (64 KB)** covers the exported `128×128` PNG plus the `16×16` grid JSON.
- Before saving or exporting, the application computes actual UTF-8 + PNG byte count. If `byte_size > MAX_ASSET_BYTE_SIZE`, the save/export operation refuses cleanly, preserves the student's editable canvas, surfaces a visible error + Retry/Simplify guidance, and emits `icon_save_failed`.

---

## 4. Lossless Nearest-Neighbour PNG Export (`128 × 128` Primary)
- **Primary Export Target:** **128 × 128 px PNG** (exact **8 × 8 px per source cell** from the 16 × 16 grid), giving crisp hard pixel edges with zero bilinear blur.
- **Secondary Compact Option:** **96 × 96 px PNG** (exact **6 × 6 px per source cell**) retained as an alternate compact file size if App Inventor lab bandwidth/upload checks prefer smaller PNGs.
- **Deterministic Local Codec (`src/utils/pixelPngCodec.ts`):** Pure TypeScript PNG encoder (valid 8-byte PNG signature, `IHDR`, palette-indexed `PLTE` + `tRNS` alpha + `IDAT`, `IEND`, CRC32) generates valid PNG bytes deterministically both in the browser (offline, zero network) and in Node/Vitest automated verification tests.

---

## 5. Stage 7 Privacy-Bounded Telemetry Events
Every event conforms to `StrictEventSchema` (UUID `event_id`, pseudonymous `learner_id`, `session_id`, `cohort_id`, `project_id`, `stage`, UTC ISO `timestamp`, `app_version`, optional fixed `result` enum; zero PII, zero free text, zero coordinate arrays):

| Event Name | When Emitted | Cardinality Rule |
| :--- | :--- | :--- |
| `icon_editor_opened` | Learner enters `S05` | Once per `S05` open |
| `icon_edit_started` | First pixel mutation after opening `S05` | **Strict max once per edit session — NEVER per pixel** |
| `icon_previewed` | Learner opens `S06` Preview | Once per preview open |
| `icon_save_started` | Learner triggers explicit Save (`S05` or `S06` `"Looks good, save"`) | Once per save attempt |
| `icon_save_succeeded` | Asset passes validation & persists to Dexie `project_asset` | Once per successful save |
| `icon_save_failed` | Asset exceeds max size or storage throws an error | Once per failed save |
| `icon_export_succeeded` | PNG download succeeds cleanly | Once per PNG download |
