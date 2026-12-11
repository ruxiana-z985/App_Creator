# Product Requirements Document (PRD) — Scope & Requirements

**Document Status:** `PROPOSED` (Stage 3 Specification; pending D005 & D009 sign-off)  
**Product:** Gursha Grade 7 App Creator Challenge — Creative Launch & MIT App Inventor Learning Experience  

---

## 1. Functional Requirements

| ID | Requirement | Linked Decision / Basis |
| :--- | :--- | :--- |
| **REQ-001** *(FUNC)* | **Pseudonymous Student Entry (S01):** Students enter via a facilitator-issued cohort code + seat/pseudonym token (no real name, phone, or email stored in the learning/analytics store). | `D003`, Privacy Rules |
| **REQ-002** *(FUNC)* | **Language & Accessibility Preferences (Global):** Every screen exposes a top-bar switcher for **English / አማርኛ (Amharic)**, **Reduced Motion** toggle, and **Sound Off (default) / Mute** toggle. | `D002`, Accessibility Spec |
| **REQ-003** *(FUNC)* | **Configurable Narrative Intro (S02):** Plays short beats answering *What are we building? Why? What do I do next?* Duration per beat is driven by external config (`INTRO_BEAT_DURATION_MS` range), never hardcoded to 90s; includes Skip and Replay. | `D001` |
| **REQ-004** *(FUNC)* | **Four Frozen Project Cards (S03–S04):** Present exactly `P01 Homework Due Checker`, `P02 Pocket-Money Tracker`, `P03 Chore Stars`, and `P04 Fare & Shopping Total` with distinct visual identity, problem summary, and app preview; confirm selection before Pixel Icon Studio. | Charter §2, `D001` |
| **REQ-005** *(FUNC)* | **Pixel Icon Studio (S05):** Provide a 16×16 pixel grid editor with project-specific starter palette (high-contrast tokens), Pencil, Eraser, Fill/Clear, Undo (≥20 steps), and starter-outline hint toggle (never forces a template). | `D002`, `E003` (`ASSUMPTION`: 16×16 grid fits ~4-min opening window) |
| **REQ-006** *(FUNC)* | **Icon Preview & Dual PNG Export (S06):** Render the icon in a simulated phone launcher frame alongside the chosen project title, and export crisp nearest-neighbor PNGs (`512×512` primary + `96×96` compact fallback) with zero external network call. | Stage 2 Q6, `D005` |
| **REQ-007** *(FUNC)* | **MIT App Inventor Handoff (S07–S08):** Provide step-by-step illustrated bilingual instructions to open the approved App Inventor path, import the project `.aia` (or create new), upload the PNG icon to `Screen1.Icon` / `Image1`, and build the `Button.Click` interaction. | `D005`, `D007`, `D008` |
| **REQ-008** *(FUNC)* | **Lesson Progress Tracker (S09):** Allow student to view personal milestones (`Icon saved`, `App Inventor opened`, `Component placed`, `Button.Click wired`, `Tested`) with zero peer comparison or countdowns. | `D003`, `E006` |
| **REQ-009** *(FUNC)* | **Facilitator Check Mode (S10):** PIN/facilitator-authenticated station view allowing rapid verification (<45s) of the 7 demonstrable skills, recording assistance level (`none` / `prompted` / `guided`), and optional explanation format. | `D003`, `D004`, `D008` |
| **REQ-010** *(FUNC)* | **Optional Skippable Feedback (S09/Closure):** Present a 3-item emoji+label comfort/clarity check and optional format selection; a prominent **Skip & Finish** button is always active and never blocks completion. | `D004`, Privacy Rules |

---

## 2. Learning Requirements

| ID | Requirement | Linked Decision / Basis |
| :--- | :--- | :--- |
| **REQ-011** *(LEARN)* | Every student project (`P01`–`P04`) requires a concrete `Button.Click` event progression culminating in an observable UI/label state change on screen. | Charter §1 |
| **REQ-012** *(LEARN)* | Each of the 4 projects teaches a distinct computational structure (`P01`: text/date list display; `P02`: numeric addition; `P03`: counter + star visual repetition; `P04`: multiplication + running sum). | Charter §2 |
| **REQ-013** *(LEARN)* | Learning evidence records **7 specific demonstrable skills** verified by a human facilitator (`learning-evidence-model.md`), never by automated click counts alone. | `D003` |
| **REQ-014** *(LEARN)* | Each project spec includes one intentional "typical bug" (e.g., wrong component text reference, unparsed empty box, missing block target) for guided debugging practice. | `E003`, `D003` |
| **REQ-015** *(LEARN)* | Student explanation of their app is optional and offered in 4 modes (private 1-on-1 demo, short oral, written card, or facilitator-supported) — never compulsory stage performance. | `D004`, `E007` |

---

## 3. Accessibility & Language Requirements

| ID | Requirement | Linked Decision / Basis |
| :--- | :--- | :--- |
| **REQ-016** *(A11Y)* | Full bilingual English + Amharic (Ge'ez) UI via typed i18n dictionary; all Amharic strings flagged `NEEDS NATIVE-SPEAKER REVIEW` before pilot. | Accessibility Spec, `E004` |
| **REQ-017** *(A11Y)* | Bundle **Noto Sans Ethiopic** locally (self-hosted WOFF2/TTF) so Ge'ez script renders reliably offline without missing-glyph tofu boxes. | Risk `R02`, `REQ-030` |
| **REQ-018** *(A11Y)* | Minimum **WCAG 2.1 AA** contrast (≥4.5:1 normal text, ≥3:1 large text & UI graphics) defined via central design tokens and validated on school LCDs. | `D002`, `E002` |
| **REQ-019** *(A11Y)* | All interactive buttons, grid cells/controls, and cards have ≥`44×44px` hit/click targets and visible keyboard focus rings. | Accessibility Spec |
| **REQ-020** *(A11Y)* | Honour `prefers-reduced-motion: reduce` AND an explicit in-app Reduced Motion toggle; motion used solely for attention, transition explanation, or feedback. | `D001`, Accessibility Spec |
| **REQ-021** *(A11Y)* | Never convey state by colour alone (pair icons + text labels); all audio/sound effects disabled (`OFF`) by default with single-click mute. | `D002`, Accessibility Spec |

---

## 4. Privacy & Child-Safety Requirements

| ID | Requirement | Linked Decision / Basis |
| :--- | :--- | :--- |
| **REQ-022** *(PRIV)* | Analytics/session events use pseudonymous `learner_id`, `session_id`, and `cohort_id` ONLY. Zero names, emails, or free-text PII in event payloads or logs. | Privacy Hard Constraint |
| **REQ-023** *(PRIV)* | Any real-world roster mapping (`student_name <-> learner_id`) lives in a **separate access-controlled store** (or facilitator paper sheet), never queried by the analytics engine. | Privacy Hard Constraint |
| **REQ-024** *(PRIV)* | Zero collection of voice, face/camera images, biometrics, GPS location, private messages, continuous screen recordings, or keystroke/mouse-velocity surveillance. | `D003`, Privacy Hard Constraint |
| **REQ-025** *(PRIV)* | Every persisted database column must be documented in `data-dictionary.md` with justification, access role, retention (`NEEDS ORGANISATIONAL APPROVAL`), and deletion path. | Privacy Hard Constraint |
| **REQ-026** *(PRIV)* | Zero student PII or Gursha IDs may be typed into MIT App Inventor (`S08`). | `D008` |
| **REQ-027** *(PRIV)* | Aggregate analytics suppress any cohort or slice below a configured `SMALL_N_THRESHOLD` (e.g., `n < 5`, `ASSUMPTION` pending org sign-off). | `E005`, Privacy Hard Constraint |
| **REQ-028** *(PRIV)* | Zero leaderboards, countdown clocks, shame rankings, or feedback reward gates. | `E006`, Privacy Hard Constraint |
| **REQ-029** *(PRIV)* | Student data, SQLite DBs, `.env` secrets, and raw observation notes are excluded from Git via `.gitignore`; seed scripts use clearly labelled synthetic fixtures. | Privacy Hard Constraint |

---

## 5. Offline, Performance & Reliability Requirements

| ID | Requirement | Linked Decision / Basis |
| :--- | :--- | :--- |
| **REQ-030** *(OFF)* | Screens `S01`–`S07`, `S09`–`S10`, Pixel Icon Studio, PNG export, and session persistence must run **100% offline** on a school PC with zero internet access. | Charter §5, `D009` |
| **REQ-031** *(OFF)* | MIT App Inventor (`S08`) is never assumed offline; `S07` displays honest connectivity requirements and offers offline fallback cards/USB `.aia` workflow if network drops. | `D005`, Stage 2 Q4/Q7 |
| **REQ-032** *(OFF)* | Local storage writes must be idempotent (keyed by `session_id`) so page reloads or network drops never duplicate learner sessions. | Risk `R03` |
| **REQ-033** *(PERF)* | Opening studio loads in `< 2.0s` on a budget school PC (4 GB RAM, HDD/low-end SSD, Chromium/Firefox) with zero external font/CDN blocking (`ASSUMPTION`). | Hardware Risk `R02` |
| **REQ-034** *(PERF)* | Pixel Icon Studio paint clicks respond in `< 16ms` (60fps frame budget); PNG export completes in `< 500ms`. | `ASSUMPTION` |
| **REQ-035** *(PERF)* | Facilitator Check (`S10`) verification workflow requires `<= 45s` per student on average so 1 facilitator can verify a 35-student class. | Risk `R04`, `D003` |

---

## 6. Out-of-Scope (Explicit Exclusions)

1. Custom browser-based App Inventor blocks compiler or APK builder inside Gursha.
2. AI assistants, chatbots, automated code-generation hints, or LLM API calls for students.
3. Persistent student skill profiles, predictive grading, or cross-term tracking without separate organisational approval.
4. Peer social feeds, public showcases, or parent-facing mobile portals in v1.

---

## 7. Measurable Success Criteria (Anti-Overclaim Compliant)

- **SC-1 (Opening Flow):** ≥80% of pilot learners export a PNG icon and reach `S07` within the configured opening window without technical crash.
- **SC-2 (First Working Interaction):** ≥70% of pilot learners demonstrate a facilitator-verified working `Button.Click` state change in MIT App Inventor (`P01`–`P04`).
- **SC-3 (Debugging Attempt):** ≥60% of pilot learners identify or fix at least one intentional or emergent bug with/without prompt (recorded transparently with assistance tag).
- **SC-4 (Accessibility & Language):** 0 WCAG AA contrast failures, 0 missing Amharic glyphs on school PCs, 100% reduced-motion parity.
- **SC-5 (Privacy Integrity):** 0 PII leaks in telemetry/Git; 100% facilitator checks paired with milestone evidence.
- **Anti-Overclaim Rule:** Completing this single ~45–60 minute lesson establishes **initial guided exposure and a verified single-app demonstration** — it **never** claims programming mastery, independent software engineering fluency, or long-term retention.
