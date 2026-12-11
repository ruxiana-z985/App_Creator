# Pixel Icon Studio (`04_PIXEL_ICON_STUDIO`) — Status: EXISTING (School Hardware Validation `UNVERIFIED`)

## Specifications & Artifacts
- `interaction-spec.md` — 16×16 grid decision (`UNVALIDATED`), 8-swatch project-accent palettes, toolset (Draw, Erase, Undo, Redo, Reset with confirmation, Starter Sketch, Guide Grid, Preview), HTML `<canvas>` pointer/touch/keyboard accessibility.
- `save-export-spec.md` — Debounced local autosave, failure/retry guarantee, `PROPOSED` 9-field `project_asset` contract (`MAX_ASSET_BYTE_SIZE = 65536`), and lossless nearest-neighbor `128×128` PNG export (`96×96` compact option retained).
- `test-cases.md` — Test matrix covering single/multi-pixel painting, erase, undo/redo bounds, reset confirmation, preview, save, leave/return crash recovery, real PNG decode verification, and failed-save simulation + recovery.
