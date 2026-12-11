# Decision Log — Gursha Grade 7 App Creator Challenge

**Governance Rule:** Every material product, technical, pedagogical, or privacy decision is recorded here.  
**Classification Scale:** `IDEAL` | `BEST` | `GOOD` | `BAD` | `DARK & DECEPTIVE` (automatic veto)  
**Evidence Confidence Scale:** `A` (high / verified primary evidence) | `B` (moderate / credible secondary or internal) | `C` (low / informed assumption) | `D` (unknown / hypothesis)  
*(Evidence grade and decision classification are independent judgements.)*

---

## Seeded Governing Decisions (D001–D005)

### D001
- **Decision:** Short, purposeful narrative intro; narrative recedes during technical work; the chosen project and icon stay connected to the App Inventor task. Intro duration is a **CONFIG VALUE** tuned by pilot, never a hardcoded "90 seconds".
- **Reason:** Prevents cognitive overload and keeps emotional engagement tethered to the concrete engineering task without wasting scarce lab time.
- **Evidence:** Cognitive load & narrative framing principles (Register E001, E003 — primary sources unverified).
- **Classification:** `BEST`
- **Confidence:** `C`
- **Risk:** Intro may still feel rushed on slow hardware or redundant for repeat sessions if skip/replay controls are not prominent.
- **Validation:** Pilot timing logs + optional student comprehension check + configurable `INTRO_BEAT_DURATION_MS`.
- **Status:** `Proposed`

### D002
- **Decision:** Restrained, accessible, high-contrast visual system. Colour values are design tokens in one central file, treated as a hypothesis to be validated by contrast tests, Amharic rendering checks, and real school-monitor testing.
- **Reason:** Low-cost school LCD monitors and bright classrooms often wash out subtle greys and low-contrast palettes; Ethiopic script requires careful line-height and weight tuning.
- **Evidence:** Visual perception & accessibility guidelines (Register E002; WCAG 2.1 AA).
- **Classification:** `GOOD`
- **Confidence:** `B`
- **Risk:** Unvalidated palette may fail contrast on aging classroom projectors/monitors or clutter Pixel Icon Studio colour discernment.
- **Validation:** Automated WCAG contrast audit + physical monitor visual check + Noto Sans Ethiopic glyph check.
- **Status:** `Proposed` (Pending school-monitor validation)

### D003
- **Decision:** Record a small set of meaningful milestones (`component_placed`, `event_configured`, `test_completed`, `error_corrected`) and pair them with **FACILITATOR-VERIFIED evidence**. No persistent ability profiles, no knowledge-tracing models, no keystroke/mouse surveillance. A software event is never proof of understanding.
- **Reason:** Respects child dignity and privacy while giving honest pedagogical signal; MIT App Inventor does not export internal telemetry automatically.
- **Evidence:** Research methods & gamification/surveillance ethics (Register E005, E006, E007).
- **Classification:** `IDEAL` (conditional on facilitator feasibility)
- **Confidence:** `B`
- **Risk:** Facilitator bandwidth in large classes (30–45 students) may bottleneck verification checks if the check workflow takes >60 seconds per student.
- **Validation:** Pilot test of Facilitator Check (S10) average completion time and facilitator workload rating.
- **Status:** `Proposed`

### D004
- **Decision:** Student explanation of their app is **OPTIONAL** and **multi-format** (private demo, short oral, written, or facilitator-supported). Never a compulsory public performance; never marketing material.
- **Reason:** Protects shy learners, language-diverse learners, and children's creative dignity; avoids coercive "demo day" stress.
- **Evidence:** Child creative-labour/IP ethics & classroom inclusion principles (Register E007).
- **Classification:** `GOOD`
- **Confidence:** `B`
- **Risk:** Optional steps may have low uptake if facilitators do not actively invite quiet formats (e.g., private 1-on-1 show).
- **Validation:** Track format uptake rates (anonymised) and optional student comfort feedback during pilot.
- **Status:** `Proposed`

### D005
- **Decision:** Technical feasibility gate: verify MIT App Inventor access, accounts, icon import, and school network behaviour on real hardware **before** committing final technical architecture. Low-fidelity design work may proceed in parallel.
- **Reason:** Eliminates the catastrophic risk of building an experience whose external handoff fails on school PCs or violates under-13 account rules.
- **Evidence:** Software engineering risk mitigation best practice; MIT App Inventor online/Google account dependencies.
- **Classification:** `BEST`
- **Confidence:** `A`
- **Risk:** Schedule delay if school hardware testing cannot be scheduled promptly.
- **Validation:** Completion and sign-off of `08_TESTING/feasibility-test-protocol.md` on target school devices.
- **Status:** `Approved as a verification requirement only` (Gate Currently OPEN)

---

## Project-Specific Logged Decisions (D006–D010)

### D006
- **Decision:** Build the Grade 7 application from scratch rather than extending legacy planning artifacts, because the supplied Grade 7 package contained only Grade 4–5 Basket Engine planning documents and no usable source code.
- **Reason:** Zero reusable code exists; forcing Grade 4–5 game mechanics into a Grade 7 App Inventor launch lesson compromises pedagogical clarity and technical cleanliness.
- **Evidence:** Internal repository inspection (no Grade 7 codebase present).
- **Classification:** `GOOD`
- **Confidence:** `A`
- **Risk:** Green-field build requires disciplined incremental testing from Stage 4 onward.
- **Validation:** Stage-by-stage verification with Vitest and Playwright.
- **Status:** `Proposed`

### D007
- **Decision:** Withhold final App Inventor integration commitment until `08_TESTING/feasibility-test-protocol.md` passes on real school hardware and organisational sign-off is obtained on the MIT App Inventor account path (Google vs `code.appinventor.mit.edu`).
- **Reason:** Documentary research in Stage 2 confirmed App Inventor requires Google accounts (age 13+ restriction) or an unverified anonymous revisit-code server (`code.appinventor.mit.edu`), and cannot export events automatically.
- **Evidence:** Stage 2 Technical Feasibility Report (`06_TECHNICAL_ARCHITECTURE/technical-feasibility-report.md`, verified 2026-12-11).
- **Classification:** `BEST`
- **Confidence:** `A`
- **Risk:** Holds back Stage 5+ App Inventor handoff finalisation until gate closes.
- **Validation:** Completed human feasibility checklist with Pass verdicts.
- **Status:** `Proposed`

### D008
- **Decision:** Zero learner personal data or Gursha pseudonymous IDs will ever be entered into MIT App Inventor; the Facilitator Check (S10) inside the local Gursha app is the sole primary learning-evidence path.
- **Reason:** MIT App Inventor is a US-hosted cloud service storing projects in Google Cloud Datastore with no automatic telemetry export API and unknown institutional DPA coverage for Ethiopian schools.
- **Evidence:** Stage 2 Technical Feasibility Report Questions 3 & 8 (verified 2026-12-11).
- **Classification:** `IDEAL`
- **Confidence:** `A`
- **Risk:** Relies on student keeping their `.aia`/revisit code separate from Gursha session tracking.
- **Validation:** Privacy audit test + dry run of S07 -> S08 -> S10 handoff.
- **Status:** `Proposed`

### D009
- **Decision:** Implement in **THIS workspace** using **Vite + React + TypeScript** (offline-installable PWA; Express, if kept, serves static files only). No Next.js, no `better-sqlite3`, and no server-side student data. Local storage uses **IndexedDB (`Dexie`)** behind an explicit storage interface, with the identity-mapping store isolated in a **separate database** that analytics code cannot import. Sync is a local queue + manual **"export events file" (JSON/CSV)**; server sync is **DEFERRED**.
- **Reason:** Aligns offline-first school-PC execution cleanly with the available workspace runtime, guarantees zero server-side PII exposure, and works fully from static/PWA installation without native SQLite binary headaches.
- **Evidence:** Stakeholder sign-off on 2026-12-11; inspection of Vite/PWA offline capabilities and privacy architecture constraints.
- **Classification:** `BEST`
- **Confidence:** `B`
- **Risk:** Shared-browser IndexedDB can be wiped if school IT clears browser profiles; requires prominent manual JSON/CSV session export at end of lesson.
- **Validation:** Offline browser reload tests, PWA installability check, static module boundary check (analytics cannot import identity store).
- **Status:** `Approved`

### D010
- **Decision:** All runtime assets, fonts (`Noto Sans Ethiopic`, `Plus Jakarta Sans`, `IBM Plex Mono`), icons, and JavaScript libraries are **bundled locally** inside the application build; **zero external CDNs** are permitted.
- **Reason:** School computer labs in Addis Ababa may have intermittent or offline networks during the lesson opening (`S01`–`S07`); CDN font failures would cause missing Ge'ez glyphs (tofu boxes) or layout shifts.
- **Evidence:** Risk R02; `REQ-017` & `REQ-030`.
- **Classification:** `BEST`
- **Confidence:** `A`
- **Risk:** Increases local JS/font bundle size slightly (mitigated by subsetting Ethiopic WOFF2 font slices via `@fontsource`).
- **Validation:** Offline network-throttled/disconnected Lighthouse/DevTools check confirming zero external requests and zero broken Ge'ez glyphs.
- **Status:** `Approved`

### D011
- **Decision:** Implement Stage 5 application foundation (strict TypeScript, i18n completeness tests, 9-table Dexie IndexedDB model isolated from identity mapping, crash-resilient session state machine, Zod-validated taxonomy event logger, PIN-gated Facilitator mode, Vitest + Playwright E2E) directly on the **D009-approved Vite + React + Express static-host stack** rather than scaffolding Next.js or `better-sqlite3`.
- **Reason:** Honours the explicit D009 architectural sign-off (`No Next.js, no better-sqlite3, no server-side student data`) while delivering every Stage 5 functional, privacy, state-persistence, and automated test requirement. Express in `server.ts` serves static files and verifies `process.env.FACILITATOR_PIN` without storing any student data.
- **Evidence:** Approved D009 stakeholder decision; `server.ts` + Vitest + Playwright verification.
- **Classification:** `BEST`
- **Confidence:** `A`
- **Risk:** Offline standalone PWA mode cannot reach the Express `/api/facilitator/verify` endpoint when disconnected from localhost; mitigated by supporting salted WebCrypto local PIN setup in `GurshaIdentityVault` when offline.
- **Validation:** Vitest unit suite + Playwright crash-and-resume E2E test + ESLint/TypeScript strict checks.
- **Status:** `Approved`
