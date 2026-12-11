# System Architecture — Gursha Grade 7 App Creator Challenge

**Document Status:** `EXISTING` (Local Vite + React + Dexie App `EXISTING`; School-Site External MIT App Inventor Handoff `UNVERIFIED`)  
**Governing Decisions:** `D001`, `D002`, `D003`, `D005`, `D007`, `D008`, `D009`, `D010`, `D011`

---

## 1. Local Application Architecture (`D009` + `D010`)
- **Runtime Stack:** Single-page Vite + React 19 + TypeScript (strict) application with Tailwind CSS and offline PWA packaging (`vite-plugin-pwa`). Express (`server.ts`) serves only static files in production plus a stateless PIN verification endpoint (`POST /api/facilitator/verify` against `process.env.FACILITATOR_PIN`). **Zero student data ever leaves the local machine to the Express server.**
- **Zero-CDN Asset Guarantee (`D010`):** Fonts (`Noto Sans Ethiopic`, `Plus Jakarta Sans`, `IBM Plex Mono`), SVG illustrations, UI icons (`lucide-react`), and JS libraries are bundled locally so the entire studio (`S01`–`S06`, `S09`, `S10`, `#/facilitator`) works completely offline.
- **Two-Database Privacy Boundary (`D009` + `D011`):**
  1. `GurshaIdentityVault` (`src/storage/identityStore.ts`): holds local cohort rosters (`displayName` <-> `learnerId`) and salted SHA-256 offline station PIN hashes. **Analytics, session state, and event modules are prohibited from importing `identityStore` (enforced by ESLint `no-restricted-imports` and `privacyBoundary.test.ts`).**
  2. `GurshaSessionDB` (`src/storage/sessionStore.ts`): 9-table Dexie IndexedDB store (`cohort`, `learner`, `session`, `student_project`, `project_asset`, `learning_evidence`, `feedback`, `event`, `pending_sync`) containing strictly pseudonymous identifiers (`LRN-*`, `SES-*`).
- **Crash-Resilient State Machine (`src/state/sessionStateMachine.ts`):** Transitions strictly between validated lesson stages (`S01`–`S10`), saving after every transition and autosaving the 16×16 HTML5 `<canvas>` `PixelEditorState` every `250 ms` plus unload flush.

---

## 2. MIT App Inventor Handoff Architecture (`S07` -> `S08` -> `S09` -> `S10`)

Because MIT App Inventor (`ai2.appinventor.mit.edu` / `code.appinventor.mit.edu`) is an external, online-only US-hosted web IDE with **no API, no webhook, no automated telemetry, and no official offline runtime** (`06_TECHNICAL_ARCHITECTURE/technical-feasibility-report.md`), the handoff boundary is explicitly partitioned into three honest categories:

### A. What Is Automated (Verified Locally Inside Gursha)
1. **Asset Preparation & Predictable Local Export (`S06` & `S07`):**
   - Pure TypeScript nearest-neighbour PNG encoder (`src/utils/pixelPngCodec.ts`) upscales the student's 16×16 pixel grid cleanly to `128×128` (and optional `96×96`) with zero blur and validates `byte_size <= 65536`.
   - One-click `"Save icon to this computer"` writes to browser `Downloads` with predictable filename **`gursha-p0X-icon-128.png`** (e.g., `gursha-p01-icon-128.png`).
2. **Pre-Launch Connectivity Check (`src/utils/connectivityCheck.ts`):**
   - Checks `navigator.onLine` synchronously first; if online, runs a short-timeout (`3.5 s`) `AbortController` probe before opening the external App Inventor URL.
   - Emits `app_inventor_launch_started` when initiated and **`app_inventor_launch_failed`** automatically whenever offline or blocked, immediately switching UI to the offline fallback kit without data loss.
3. **Printable Offline Task-Card Bundle (`src/data/projectKits.ts`):**
   - Generates a zero-dependency standalone printable HTML pack (`gursha-offline-task-cards.html`) for all four projects (`P01`–`P04`), downloadable and viewable without internet.
4. **In-App Self-Ticked Progress (`S09`) & Evidence Persistence (`S10`):**
   - Student self-ticks 6 calm lesson milestones on `S09` (`selfProgressJson` stored in `GurshaSessionDB.session`), immediately visible to the facilitator on `S10` and `#/facilitator` (no scores, rankings, or timers).
   - Manual JSON/CSV event export queue handles offline classroom data collection.

### B. What Is Manual (Human Actions Required at the Classroom PC)
1. **Observable Launch Confirmation (`S07`):**
   - Student opens the external MIT App Inventor tab via the `<a target="_blank" rel="noopener noreferrer">` control.
   - Because Gursha cannot inspect a cross-origin browser tab, **`app_inventor_launch_succeeded` is emitted ONLY when the student or facilitator explicitly confirms `"App Inventor workspace is open"`** (never on link click alone).
2. **Account / Revisit Code Entry (`D005` / `D007`):**
   - Student or facilitator signs in using the school-approved path (Google Workspace for Education or `code.appinventor.mit.edu` 4-word revisit code — zero student PII or Gursha IDs entered per `D008`).
3. **From-Blank Project Creation (`S08`):**
   - Because pre-built `.aia` import has NOT been verified on target school hardware, students create a blank project (`Projects > Start new project`) and follow the step-by-step Designer + `Button.Click` Task Cards (`P01`–`P04`).
4. **Manual PNG Icon Upload:**
   - Student follows the numbered guide in `S07` (`Media > Upload File...` -> select `Downloads/gursha-p0X-icon-128.png` -> set `Screen1.Icon` and/or visible `ImageIcon.Picture`).
5. **Companion / Device Testing & Facilitator Verification (`S10`):**
   - Student tests their app with a physical phone/tablet (or fallback walkthrough if Wi-Fi Companion is blocked) and calls the facilitator to check off the 7 skills (`S10`).

### C. What Remains `UNVERIFIED` (Gated on `08_TESTING/feasibility-test-protocol.md`)
| External Dependency | Current Verdict | Verification Protocol Step | Fallback if Failed on Site |
| :--- | :--- | :--- | :--- |
| School firewall & proxy access to `ai2.appinventor.mit.edu` / `code.appinventor.mit.edu` | `UNVERIFIED` | Protocol Section A1–A3 (5+ PCs simultaneously) | Switch to printable/offline `S08` Task Cards (`offline_fallback_used = true`) and paper/board dry-run check. |
| Under-13 student account path & organisational approval (`D007`) | `UNVERIFIED` / `NEEDS APPROVAL` | Protocol Section A4 | School Workspace accounts or `code.appinventor.mit.edu` revisit codes approved by leadership. |
| Pre-built `.aia` archive import reliability | `UNVERIFIED` | Protocol Section B1 | Defaulted to **exact from-blank build steps** in `S08` and `05_PROJECT_TEMPLATES/*/task-cards.md`. |
| PNG icon upload (`128×128` / `96×96`) to `Screen1.Icon` | `UNVERIFIED` | Protocol Section B3a–B3c | Place uploaded PNG into visible `ImageIcon.Picture` on `Screen1` so student sees their icon live. |
| Live device testing via Wi-Fi AI2 Companion vs USB / Emulator | `UNVERIFIED` | Protocol Section B2a–B2c | Facilitator demo USB device or guided dry-run explanation (`D004`). |
