# Interaction Storyboard (`S01`–`S10`)

**Document Status:** `PROPOSED` (Stage 3 Experience Specification)  
**Translation Notice:** All Amharic (Ge'ez) strings below are preliminary drafts and are marked **`NEEDS NATIVE-SPEAKER REVIEW`** before classroom deployment.  
**Global Accessibility Bar (Present on S01–S10 except S08 external):** Language (`EN | አማርኛ`), Reduced Motion toggle, Sound (`OFF` by default), ≥44px targets.

---

## Screen Inventory (`PROPOSED`)

| ID | Screen Name | Environment | Hypothesis Duration |
| :--- | :--- | :--- | :--- |
| **S01** | Student Identity | Gursha (Offline) | 45–90 sec |
| **S02** | Mission Introduction (Gursha Desktop) | Gursha (Offline) | Config range: 35–75 sec (D001) |
| **S03** | Project Selection | Gursha (Offline) | 60–120 sec |
| **S04** | Project Confirmation | Gursha (Offline) | 30–45 sec |
| **S05** | Pixel Icon Studio | Gursha (Offline) | 3–5 min |
| **S06** | Icon Preview | Gursha (Offline) | 30–60 sec |
| **S07** | App Inventor Transition | Gursha (Offline) | 60–90 sec |
| **S08** | App Inventor Workspace (external; documented handoff only) | External (`ai2` / `code`) | 25–35 min |
| **S09** | Lesson Progress | Gursha (Offline) | 2–4 min |
| **S10** | Facilitator Check | Gursha (Offline) | 45–90 sec + Optional Feedback |

---

## S01 — Student Identity (`PROPOSED`)
- **Purpose:** Start a pseudonymous local lesson session with preferred language and accessibility defaults without collecting PII.
- **Student Goal:** Enter classroom code + seat token and begin the lesson.
- **What Appears:** Gursha Grade 7 banner, Language selector (`English` / `አማርኛ`), Accessibility quick checkboxes (`Reduced Motion`, `Sound Off`), Cohort Code input, Seat/Token input, Notice that no real name is needed.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Enter your class code and seat token to start. Do not type your full name."`
  - **AM:** `"ለመጀመር የክፍል ኮድዎን እና የመቀመጫ መለያዎን ያስገቡ። ሙሉ ስምዎን አይጻፉ።"`
- **Primary Action:** `"Start Lesson"` / `"ትምህርቱን ጀምር"` (`>=44px`).
- **Secondary Action:** `"Resume Existing Seat Session"` (if page refreshed mid-lesson).
- **System Response:** Validates format with Zod, creates/resumes pseudonymous `session_id` + `learner_id`, navigates to `S02`.
- **Loading State:** Inline subtle spinner (<300ms) `"Preparing your desk..."` / `"ጠረጴዛዎን በማዘጋጀት ላይ..."`.
- **Error State:** Invalid/empty cohort or seat code -> accessible inline alert (`role="alert"`) highlighting the field with icon + text.
- **Recovery Option:** `"Use Demo Classroom (ADDIS-DEMO)"` button for facilitator troubleshooting or offline testing.
- **Data Collected (Events Only):** `session_started`, `a11y_preference_set` (`learner_id`, `session_id`, `cohort_id`, `language`, `reduced_motion`).
- **Next Screen:** `S02` (Mission Introduction).
- **Expected Duration (Hypothesis):** 45–90 seconds.

---

## S02 — Mission Introduction (`PROPOSED`)
- **Purpose:** Deliver the short, configurable narrative framing (*What are we building? Why? What do I do next?*) on the Gursha Desktop (`D001`).
- **Student Goal:** Understand today's mission and move quickly into choosing a real app.
- **What Appears:** Clean desktop scene showing the 3-beat mission panel (`opening-narrative.md`), progress dots (1–3), caption strip, **Skip Intro**, **Replay**, and **Next / Choose My App**.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Today you will design an app icon and build a working button app in MIT App Inventor."`
  - **AM:** `"ዛሬ የመተግበሪያ ምልክት ነድፈው በMIT App Inventor ውስጥ የሚሰራ የአዝራር መተግበሪያ ይገነባሉ።"`
- **Primary Action:** `"Choose My App"` / `"መተግበሪያዬን ምረጥ"` (or auto-advance prompt at end of Beat 3).
- **Secondary Action:** `"Skip Intro"` / `"መግቢያውን እለፍ"`, `"Replay"` / `"እንደገና አጫውት"`.
- **System Response:** Advances beats on configurable timer (`INTRO_BEAT_DURATION_MS`) or manual Next; fades calmly to `S03` (or swaps instantly if Reduced Motion is enabled).
- **Loading State:** Preloaded local SVG/PNG assets; zero remote fetch.
- **Error State:** Asset missing fallback -> renders caption-only text card with full navigation.
- **Recovery Option:** Manual beat stepper (`1 | 2 | 3`) + `"Skip Intro"` always clickable.
- **Data Collected (Events Only):** `intro_started`, `intro_completed` or `intro_skipped` (with `beat_reached`).
- **Next Screen:** `S03` (Project Selection).
- **Expected Duration (Hypothesis):** 35–75 seconds (configurable via D001).

---

## S03 — Project Selection (`PROPOSED`)
- **Purpose:** Present the 4 frozen Grade 7 apps (`P01`–`P04`) with distinct everyday context, problem, and `Button.Click` outcome.
- **Student Goal:** Pick one app that feels useful to build today.
- **What Appears:** 2×2 accessible card grid: `P01 Homework Due Checker`, `P02 Pocket-Money Tracker`, `P03 Chore Stars`, `P04 Fare & Shopping Total`. Each card displays an illustrative icon, 1-sentence problem, what the button does, and distinct colour token paired with label/shape.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Pick one app to build today. Each app solves a different everyday task."`
  - **AM:** `"ዛሬ የሚገነቡትን አንድ መተግበሪያ ይምረጡ። እያንዳንዱ መተግበሪያ የተለየ የዕለት ተዕለት ችግር ይፈታል።"`
- **Primary Action:** `"Select This App"` / `"ይህን መተግበሪያ ምረጥ"` on any card.
- **Secondary Action:** `"Back to Mission Intro"` / `"ወደ መግቢያ ተመለስ"`.
- **System Response:** Saves draft selection locally and transitions to `S04`.
- **Loading State:** Immediate local render.
- **Error State:** Local storage write failure -> non-blocking warning banner with Retry.
- **Recovery Option:** Students can freely return from `S04` to change selection before exporting.
- **Data Collected (Events Only):** `project_viewed`, `project_selected` (`project_id`: `P01`..`P04`).
- **Next Screen:** `S04` (Project Confirmation).
- **Expected Duration (Hypothesis):** 60–120 seconds.

---

## S04 — Project Confirmation (`PROPOSED`)
- **Purpose:** Confirm the chosen project's concrete screen layout, components, and what the student will build in App Inventor before entering Pixel Icon Studio.
- **Student Goal:** Verify their choice and understand the two-part build (1. Icon -> 2. App Inventor `Button.Click`).
- **What Appears:** Summary card for chosen `P01`–`P04`, simple wireframe preview of the App Inventor screen, list of 3–4 components (`Label`, `TextBox`, `Button`, `Image`), and the `Button.Click` goal.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Great choice! First paint your app's icon, then build this screen in App Inventor."`
  - **AM:** `"ጥሩ ምርጫ! በመጀመሪያ የመተግበሪያዎን ምልክት ይሳሉ፣ ከዚያም ይህን ስክሪን በApp Inventor ውስጥ ይገንቡ።"`
- **Primary Action:** `"Open Pixel Icon Studio"` / `"የፒክሰል ምልክት ስቱዲዮን ክፈት"`.
- **Secondary Action:** `"Choose a Different App"` / `"ሌላ መተግበሪያ ምረጥ"`.
- **System Response:** Locks active project for the session (editable if returning) and opens `S05`.
- **Loading State:** Immediate transition.
- **Error State:** No project selected (e.g. deep-link) -> redirects safely to `S03`.
- **Recovery Option:** `"Choose a Different App"` returns to `S03`.
- **Data Collected (Events Only):** `project_confirmed` (`project_id`).
- **Next Screen:** `S05` (Pixel Icon Studio).
- **Expected Duration (Hypothesis):** 30–45 seconds.

---

## S05 — Pixel Icon Studio (`PROPOSED`)
- **Purpose:** Enable the student to create a custom, recognisable 16×16 app icon tied directly to their chosen project (`D001`).
- **Student Goal:** Paint a clean icon using project-specific colours and advance to preview/export.
- **What Appears:** Interactive 16×16 pixel grid (`>=44px` tool buttons; keyboard arrow + Space painting supported), 8-colour high-contrast palette tailored to `P01`–`P04` (with colour names/patterns on hover), tools: **Paint**, **Erase**, **Undo**, **Clear**, **Hint Outline Toggle** (optional faint guide), and live 48×48 miniature preview.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Paint your app icon on the 16×16 grid. Keep shapes bold so they look clear on a phone!"`
  - **AM:** `"የመተግበሪያ ምልክትዎን በ16×16 ፍርግርግ ላይ ይሳሉ። በስልክ ላይ ግልጽ እንዲሆን ቅርጾቹን ጎላ አድርገው ይሳሉ!"`
- **Primary Action:** `"Preview & Save Icon"` / `"ምልክቱን ይመልከቱ እና ያስቀምጡ"`.
- **Secondary Action:** `"Load Starter Sketch"` / `"መነሻ ንድፍ አስገባ"` (for students stuck on a blank grid), `"Undo"` / `"መልስ"`.
- **System Response:** Autosaves pixel matrix (`16×16` array) locally after every stroke; transitions to `S06` on primary click.
- **Loading State:** None (instant client state).
- **Error State:** Empty canvas warning if 0 pixels painted -> gentle prompt `"Paint at least a few squares or load a starter sketch before saving."`
- **Recovery Option:** Undo stack (≥20 actions) + `"Load Starter Sketch"` never traps a student.
- **Data Collected (Events Only):** `icon_studio_opened`, `icon_starter_used` (boolean), `icon_draft_saved`. *(No mouse-path or keystroke telemetry — D003).*
- **Next Screen:** `S06` (Icon Preview).
- **Expected Duration (Hypothesis):** 3–5 minutes.

---

## S06 — Icon Preview (`PROPOSED`)
- **Purpose:** Preview the icon in context (phone launcher tile + App Inventor `Screen1` preview) and export crisp PNG files for App Inventor (`Stage 2 Q6`).
- **Student Goal:** Download their PNG icon to the PC and verify it looks readable.
- **What Appears:** Phone home-screen mockup showing the student's icon + project name (`P01`–`P04`), download buttons for **`512×512 PNG (Recommended)`** and **`96×96 PNG (Compact)`**, and clear save location reminder (`Downloads` folder).
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Save your icon as a PNG file, then remember it is in your Downloads folder."`
  - **AM:** `"ምልክትዎን እንደ PNG ፋይል ያስቀምጡ፣ ከዚያ በDownloads አቃፊ ውስጥ መኖሩን ያስታውሱ።"`
- **Primary Action:** `"Save PNG & Continue"` / `"PNG አስቀምጥ እና ቀጥል"`.
- **Secondary Action:** `"Edit Icon"` / `"ምልክቱን አርትዕ"` (returns to `S05`), `"Download 96×96 Compact PNG"`.
- **System Response:** Generates lossless nearest-neighbor PNG Blob locally, triggers browser file download (`gursha-P0X-icon-512.png`), marks `icon_exported` milestone, unlocks `"Continue to App Inventor"` -> `S07`.
- **Loading State:** `"Creating PNG..."` (<500ms).
- **Error State:** Browser download blocked -> inline Canvas right-click `"Save Image As..."` fallback display.
- **Recovery Option:** Direct displayed PNG `<img src={dataUrl}>` right-click save fallback + `"Edit Icon"`.
- **Data Collected (Events Only):** `icon_exported` (`project_id`, `size_px`: `512` | `96`).
- **Next Screen:** `S07` (App Inventor Transition).
- **Expected Duration (Hypothesis):** 30–60 seconds.

---

## S07 — App Inventor Transition (`PROPOSED`)
- **Purpose:** Bridge the offline Gursha studio cleanly into the online MIT App Inventor workspace without assuming offline capability (`REQ-OFF-002`).
- **Student Goal:** Open MIT App Inventor, import their project template (`.aia`) or start fresh, upload their PNG icon, and see their exact `Button.Click` guide.
- **What Appears:** 4-step visual checklist customized to `P01`–`P04`:
  1. Download starter `.aia` (if available) or prepare blank project.
  2. Open approved App Inventor URL (`ai2.appinventor.mit.edu` or `code.appinventor.mit.edu` — with note to write down 4-word revisit code on paper, NEVER real name).
  3. Upload PNG to **Media > Upload File** and set **Screen1.Icon** + **Image1.Picture**.
  4. Build the `Button.Click` blocks shown in the side reference card.
  Plus an explicit **Connectivity Status / Offline Fallback Card** toggle.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Now open MIT App Inventor in a new tab. Keep this Gursha guide open so you can check your steps!"`
  - **AM:** `"አሁን MIT App Inventorን በአዲስ ትር ይክፈቱ። ደረጃዎችዎን ለማየት ይህን የጉርሻ መመሪያ ክፍት አድርገው ይያዙ!"`
- **Primary Action:** `"Open MIT App Inventor"` (anchor link `target="_blank" rel="noopener"` — avoids `window.open` popup blocks) + `"I'm Building in App Inventor -> Go to Lesson Tracker"`.
- **Secondary Action:** `"Show Offline / No-Internet Fallback"` / `"የኢንተርኔት መቋረጥ አማራጭን አሳይ"`, `"Re-download PNG Icon"`.
- **System Response:** Logs handoff attempt and navigates Gursha tab to `S09` (or opens collapsible reference drawer).
- **Loading State:** Static local guide.
- **Error State:** Connectivity unavailable -> student clicks Offline Fallback Card displaying printed/USB `.aia` + paper block-tracing instructions.
- **Recovery Option:** Offline Fallback mode lets student continue to `S09`/`S10` without getting stuck.
- **Data Collected (Events Only):** `app_inventor_handoff_viewed`, `offline_fallback_opened` (if clicked).
- **Next Screen:** `S08` (External MIT App Inventor tab) while Gursha tab moves to `S09`.
- **Expected Duration (Hypothesis):** 60–90 seconds.

---

## S08 — App Inventor Workspace (External; Documented Handoff Only) (`PROPOSED`)
- **Purpose:** Student builds, designs, programs (`Button.Click`), tests, and debugs their chosen `P01`–`P04` app inside MIT App Inventor.
- **Student Goal:** See their custom icon and working `Button.Click` interaction live on Companion/Emulator/USB or Designer+Blocks.
- **What Appears:** External MIT App Inventor Designer & Blocks UI (not controlled by Gursha code).
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):** N/A inside MIT UI (MIT App Inventor has partial community translations; Gursha's `S07`/`S09` keeps bilingual cheat-sheet labels alongside English MIT block names like `Button1.Click` and `Label1.Text`).
- **Primary / Secondary Actions:** Per MIT App Inventor (`Projects > Import .aia`, `Media > Upload File`, `Designer`, `Blocks`, `Connect > AI Companion`).
- **System Response / Loading / Error / Recovery:** Governed by `06_TECHNICAL_ARCHITECTURE/technical-feasibility-report.md` Q4 & Q7 (never refresh tab if internet drops; export `.aia` locally if cached; notify facilitator).
- **Data Collected (Events Only):** **NONE automatically** (`D008`).
- **Next Screen:** Student switches back to Gursha tab (`S09`).
- **Expected Duration (Hypothesis):** 25–35 minutes.

---

## S09 — Lesson Progress (`PROPOSED`)
- **Purpose:** Give the student a calm personal checklist of milestones (`D003`), keep their `P01`–`P04` `Button.Click` guide handy, and invite an **optional, multi-format explanation** (`D004`).
- **Student Goal:** Self-check their build progress, optionally share how their app works in their preferred format, and call the facilitator when ready.
- **What Appears:**
  - Personal milestone checkboxes (no peer scores): `[ ] Icon uploaded`, `[ ] Components placed`, `[ ] Button.Click connected`, `[ ] Tested on device/screen`, `[ ] Fixed an error`.
  - Optional Explanation card (`D004`): `"Would you like to share what your app does? (Optional)"` with 4 non-compulsory choices: *Show facilitator 1-on-1*, *Write 1–2 sentences*, *Short spoken walkthrough*, or *Skip explanation*.
  - `"Ready for Facilitator Check"` button.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Check off what you built. When you are ready, raise your hand or tap Ready for Facilitator Check."`
  - **AM:** `"የገነቡትን ምልክት ያድርጉ። ዝግጁ ሲሆኑ እጅዎን ያውጡ ወይም ለአስተባባሪ ማረጋገጫ ዝግጁ ነኝ የሚለውን ይጫኑ።"`
- **Primary Action:** `"Ready for Facilitator Check"` / `"ለአስተባባሪ ማረጋገጫ ዝግጁ ነኝ"` -> `S10`.
- **Secondary Action:** `"View Step-by-Step Block Guide"` (re-opens `S07` drawer).
- **System Response:** Records self-reported milestones (`component_placed`, `event_configured`, `test_completed`, `error_corrected` — marked `self_reported` until facilitator confirms on `S10`).
- **Loading State:** Instant local save.
- **Error State:** Local save warning with Retry.
- **Recovery Option:** Can toggle checkboxes freely; explanation field is completely optional.
- **Data Collected (Events Only):** `milestone_self_checked`, `explanation_format_chosen` (`private_demo` | `oral` | `written` | `facilitator_supported` | `skipped`).
- **Next Screen:** `S10` (Facilitator Check).
- **Expected Duration (Hypothesis):** 2–4 minutes.

---

## S10 — Facilitator Check (`PROPOSED`)
- **Purpose:** Record facilitator-verified evidence across the 7 demonstrable skills (`D003`), capture assistance level honestly, and offer optional skippable student feedback.
- **Student Goal:** Demonstrate their working button app (or offline card if network failed) and finish the lesson comfortably.
- **What Appears:**
  - **Part A (Facilitator PIN-gated):** 7-skill checklist (`learning-evidence-model.md`) with 4 states (`Independent` / `With Prompt` / `With Guided Help` / `Not Yet`), `Offline Fallback Used` toggle, and **Save Verification**.
  - **Part B (Student-facing after verification or independent closure):** Optional 3-item feedback (*Did you understand the steps? Was building fun? Did you feel rushed?*) with emoji+text labels and a prominent **`Skip & Finish`** button.
- **Bilingual Text (`NEEDS NATIVE-SPEAKER REVIEW`):**
  - **EN:** `"Great effort today! You can share quick feedback below, or press Skip & Finish anytime."`
  - **AM:** `"ዛሬ ጥሩ ጥረት አድርገዋል! ከታች አጭር አስተያየት መስጠት ወይም በማንኛውም ጊዜ 'ዝለል እና ጨርስ' የሚለውን መጫን ይችላሉ።"`
- **Primary Action:** Facilitator: `"Save Verification"` / Student: `"Finish Lesson"` or `"Skip & Finish"`.
- **Secondary Action:** `"Return to Lesson Progress"` / `"ወደ ትምህርት ሂደት ተመለስ"`.
- **System Response:** Stores verified evidence record (`pseudonymous learner_id` + `session_id` only), marks session closed cleanly, clears screen for next class without exposing previous student's work.
- **Loading State:** `"Saving check..."` (<300ms).
- **Error State:** Wrong facilitator PIN -> clear inline message `"Incorrect PIN — try again"` (no lockout during busy class, simple retry).
- **Recovery Option:** Facilitator can re-open and amend a verification using `session_id` before exporting end-of-class summary.
- **Data Collected (Events Only):** `facilitator_check_saved`, `feedback_submitted` or `feedback_skipped`.
- **Next Screen:** Clean Ready/Reset screen (`S01`) for next student cohort.
- **Expected Duration (Hypothesis):** 45–90 seconds (verification + optional feedback).
