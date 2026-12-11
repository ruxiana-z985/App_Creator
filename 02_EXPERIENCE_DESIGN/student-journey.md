# Student Journey — Gursha Grade 7 App Creator Challenge

**Document Status:** `PROPOSED` (Stage 3 Experience Specification)  
**Lesson Arc:** One continuous ~45–60 minute classroom session (two connected environments: Gursha Launch Studio -> MIT App Inventor -> Gursha Check & Closure).

---

## Journey Phases Overview

```
[Phase 1: Entry]  ->  [Phase 2: Creation]  ->  [Phase 3: App Inventor]  ->  [Phase 4: Learning Evidence]
  S01 -> S02             S03 -> S04 -> S05 -> S06      S07 -> S08 (external)          S09 -> S10 -> Closure
```

---

## Phase 1: Entry (`S01`–`S02`) — Hypothesis: ~2–4 minutes
1. **Student Identity (`S01`):** Student sits at a school PC, selects language (**English** or **አማርኛ**), checks Accessibility quick toggles (Reduced Motion / Sound Off by default), and enters their facilitator-provided **Cohort Code + Seat/Pseudonym Token** (e.g., `ADDIS-7B` + `Seat-14`). No real name is typed into the app.
2. **Gursha Desktop & Mission Intro (`S02`):** Lands on the clean Gursha Desktop and views a short, configurable narrative intro (`D001`) answering three concrete questions:
   - *What are we building today?* A real mobile app that solves an everyday Addis Ababa student/family problem.
   - *Why?* You design the icon, wire the button action, and make it work on a real screen.
   - *What do I do next?* Pick 1 of 4 apps, paint its icon, and open App Inventor.
   - Students who want to move faster can click **Skip Intro** at any time, or **Replay**.

## Phase 2: Creation (`S03`–`S06`) — Hypothesis: ~6–8 minutes
3. **Choose an App (`S03`–`S04`):** Student compares the 4 frozen options (`P01 Homework Due Checker`, `P02 Pocket-Money Tracker`, `P03 Chore Stars`, `P04 Fare & Shopping Total`), reads what their `Button.Click` app will do, and confirms their choice (`S04`).
4. **Pixel Icon Studio (`S05`):** Student paints a personal 16×16 pixel icon using their project's accessible colour palette (with optional faint starter outline). No countdown timer pressures them; a gentle, non-blocking prompt reminds them when they are ready to export.
5. **Save Visual Asset (`S06`):** Student previews their icon inside a realistic phone-home-screen tile alongside their app title and downloads the crisp PNG (`512×512` primary + `96×96` compact fallback) directly to the PC's local `Downloads` folder.

## Phase 3: MIT App Inventor Build (`S07`–`S08`) — Hypothesis: ~25–35 minutes
6. **Launch Handoff (`S07`):** Gursha shows a visual checklist tailored to the student's chosen project (`P01`–`P04`):
   - How to open the school-approved App Inventor URL (`ai2.appinventor.mit.edu` or `code.appinventor.mit.edu`).
   - How to import their `.aia` starter (or start a fresh project).
   - How to upload their custom PNG icon (`Screen1.Icon` and `Image1.Picture`).
   - If internet is down, **Offline Fallback Card** shows the paper/USB workflow immediately.
7. **Design, Program, Test & Debug (`S08` — External App Inventor):**
   - Student designs the simple interface (`Label`, `TextBox`, `Button`, `Image`).
   - Student programs the `when Button.Click do` block chain specific to their project (`P01`–`P04`), ending in a clear on-screen label/display change.
   - Student tests via Companion / USB / Emulator, encounters the typical starter bug (or their own typo), and fixes it.

## Phase 4: Learning Evidence & Closure (`S09`–`S10`) — Hypothesis: ~5–8 minutes
8. **Lesson Progress & Optional Explanation (`S09`):** Student returns to the Gursha tab, ticks off self-check steps, and may **optionally** choose how they want to share what their app does (private 1-on-1 demo to facilitator, 2-sentence written note, short oral summary, or facilitator-supported walkthrough — `D004`).
9. **Facilitator Check (`S10`):** Facilitator visits the station (or opens Facilitator Mode), tests the working `Button.Click` app with the student, asks 2–3 diagnostic questions, marks the verified skills + assistance level (`D003`).
10. **Optional Feedback & Finish:** Student sees a 3-face optional feedback prompt with a large **Skip & Finish** button — never gated, never ranked against classmates.
