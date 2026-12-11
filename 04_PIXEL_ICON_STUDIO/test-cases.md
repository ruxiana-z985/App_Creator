# Pixel Icon Studio — Automated & Classroom Test Cases (`S05` & `S06`)

**Related Specs:** `interaction-spec.md`, `save-export-spec.md`

---

## Automated Test Matrix (Vitest + Playwright)

| ID | Scenario | Layer | Expected Outcome |
| :--- | :--- | :--- | :--- |
| **TC-PIS-01** | **Paint one pixel** | Unit (`pixelGridModel.test.ts`) + Component (`pixelStudio.test.tsx`) | Painting cell `(r, c)` updates only that cell to selected swatch hex, increments painted count by 1, pushes 1 undo snapshot, and clears redo stack. |
| **TC-PIS-02** | **Paint many pixels** | Unit + Component | Pointer/batch painting across multiple cells updates all distinct cells cleanly; **crucially, `icon_edit_started` emits ONLY ONCE across the whole edit session, never per pixel**. |
| **TC-PIS-03** | **Erase pixel** | Unit + Component | Switching to Erase (`erase`) clears painted cells back to `''` and preserves untouched cells; erasing an already empty cell is a no-op (no spurious history entry). |
| **TC-PIS-04** | **Undo & Redo limits** | Unit + Component | Undo reverts up to bounded stack depth (`MAX_HISTORY_STEPS = 40`); stepping past max depth discards oldest snapshot safely; Undo on empty history is a safe no-op; Redo restores undone states; any new edit after Undo clears Redo stack. |
| **TC-PIS-05** | **Reset with confirmation** | Unit + Component | Clicking `Reset` opens accessible confirmation dialog without clearing the grid yet. Cancelling leaves all painted pixels intact. Confirming pushes an undoable snapshot and clears all 256 cells. |
| **TC-PIS-06** | **Preview & Keep editing (`S06`)** | Component + Playwright E2E | `Preview & Export Icon` blocks grids with `< 4` painted pixels with clear warning. Valid grids open `S06` showing `48×48`, `96×96`, and `128×128` crisp previews, emitting `icon_previewed`. Clicking `"Keep editing"` returns to `S05` with all pixels intact. |
| **TC-PIS-07** | **Explicit Save (`Looks good, save`)** | Component + Playwright E2E | Clicking `"Looks good, save"` emits `icon_save_started` -> `icon_save_succeeded`, persists `project_asset` (`saved: true`, all 9 proposed fields, `byte_size <= 65536`), and displays visible `SaveConfirmation`. |
| **TC-PIS-08** | **Leave, refresh & crash recovery** | Playwright E2E (`stage7-pixel-studio.spec.ts`) | Paint pixels, close tab / reload immediately (even before/after autosave debounce), reopen `/#/lesson`: student resumes at `S05` with every painted pixel, active project (`P01`–`P04`), and `pixel_grid_json` preserved intact. |
| **TC-PIS-09** | **PNG export validity (decode check)** | Unit (`pixelPngCodec.test.ts`) + Component | Export `128×128` PNG bytes, decode raw PNG chunks (`IHDR`, `PLTE`, `tRNS`, `IDAT`, `IEND`), and assert exact `width === 128`, `height === 128`, `byte_size <= 65536`, and exact pixel RGBA values matching `(row, col)` source swatches at nearest-neighbor 8×8 blocks. |
| **TC-PIS-10** | **Failed-save simulation & recovery** | Component (`pixelStudio.test.tsx`) + Playwright E2E | Simulate storage write rejection (`saveProjectAsset` throws): in-memory pixels remain 100% preserved, `ErrorMessage` + `"Retry Save"` button render, `icon_save_failed` emits. Clicking `"Retry Save"` after storage recovers completes save (`icon_save_succeeded`) with zero lost pixels. |
