# Application Entry (`app/` vs `/src/`)

See `00_PROJECT_MANAGEMENT/decision-log.md` (**D009**):
- The documented Gursha Learn stack specifies `app/` (Next.js App Router + SQLite).
- This workspace currently runs **Vite + React 19 + TypeScript** under `/src/` and `/index.html`.
- No production features have been built yet (`MISSING`). Resolve D009 before Stage 4 implementation.
