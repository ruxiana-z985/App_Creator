# Project Charter — Gursha Grade 7 App Creator Challenge

**Document Status:** EXISTING (Governance Foundation)  
**Target Learners:** Grade 7 students (approx. ages 12–13) in Addis Ababa, Ethiopia  
**Languages:** English and Amharic (Ge'ez script)  

---

## 1. Product Boundary

The **Gursha Grade 7 App Creator Challenge: Creative Launch and App Inventor Learning Experience** is a **single continuous classroom lesson**.

- **Lesson Opening (in-app launch experience):** Student pseudonymous entry -> Gursha Desktop -> short configurable animated mission -> selection of one of four real-world apps -> **Pixel Icon Studio** -> PNG icon export. This opening is NOT a separate standalone product or game; it directly prepares the visual asset and mental model for the build task.
- **Core Build Phase (external tool: MIT App Inventor):** Student transitions into MIT App Inventor (via approved school account/code-server workflow), sets up their project and `Screen1.Icon`, places interface components, programs at least one working `Button.Click` interaction (changing screen text/state meaningfully), and tests/debugs the result.
- **Closure & Evidence Phase (in-app + facilitator):** Facilitator verifies demonstrable skills via the Facilitator Check (S10), student optionally shares an explanation in a comfortable format (D004), and student may optionally give skippable lesson feedback.

---

## 2. Frozen Project Options

These four project identities are **frozen**. They must never be replaced, renamed, merged, or expanded without a formal Charter amendment and Decision Log entry:

| ID | Project Name | Core Problem & Domain | Distinct Technical Mechanics |
| :--- | :--- | :--- | :--- |
| **P01** | **Homework Due Checker** | Organising homework subjects and upcoming due dates | Subject & due-date text input, list/display update, status toggle |
| **P02** | **Pocket-Money Tracker** | Recording pocket money received/spent in Birr (ETB) | Numeric validation, running balance addition/subtraction |
| **P03** | **Chore Stars** | Recording completed household chores and earned stars | Counter increment, star symbol/text display, milestone message |
| **P04** | **Fare & Shopping Total** | Calculating transport fare or market shopping costs in ETB | Unit price × quantity multiplication and running total sum |

---

## 3. Five Workstreams

1. **Student Experience:** Narrative opening, bilingual copy (EN + Amharic), accessibility (WCAG AA, ≥44px targets, reduced motion), Pixel Icon Studio UX, smooth handoff to MIT App Inventor.
2. **Engineering:** Offline-first application architecture, pseudonymous session persistence, dual PNG icon export, Zod validation, Vitest unit suite, Playwright E2E suite.
3. **Educational Quality:** Project specifications (P01–P04), 7-skill Learning Evidence Model, facilitator questioning protocol, anti-overclaim rubric.
4. **Data Intelligence & Privacy:** Strict pseudonymity, separated identity-mapping store, data dictionary with justification per field, small-n suppression, optional skippable feedback, retention & safeguarding drafts.
5. **Quality & Delivery:** D005 Technical Feasibility Gate on real school hardware/network, verification against honest status vocabulary (`EXISTING`, `PARTIAL`, `MISSING`, `BLOCKED`, `UNVERIFIED`), release readiness.

---

## 4. Measurable Success Criteria (Post-Build & Pilot)

1. **Lesson Continuity:** ≥80% of participating pilot students transition from S01 (Entry) through S06 (Icon Export) into MIT App Inventor without facilitator takeover of their mouse/keyboard.
2. **Working Interaction:** ≥70% of students demonstrate a working `Button.Click` event in MIT App Inventor (either live via Companion/Emulator or verified on-screen by a facilitator).
3. **Facilitator-Verified Evidence:** 100% of recorded learning outcomes pair system milestones with a live Facilitator Check (D003) — zero reliance on automated software telemetry alone.
4. **Language & Rendering Integrity:** Zero broken Ge'ez glyphs (tofu boxes) and WCAG AA contrast pass across 100% of screens on target school monitors.
5. **Privacy & Safety Compliance:** Zero PII in analytics events or Git commits; 100% of feedback remains skippable without gating progress.

*Constraint:* No single-lesson demonstration may be reported as "mastery" of programming or mobile app development.

---

## 5. Explicit Non-Goals

- Building a custom blocks-programming clone inside the Gursha app (MIT App Inventor remains the build environment).
- Automated grading of App Inventor `.aia` internals or silent student surveillance.
- Leaderboards, timers/countdown pressure, streaks, badges used for ranking, or public student comparisons.
- AI chatbots, automated tutoring LLMs, or student-facing generative AI.
- Cloud-dependent operation for the opening studio (must function offline on a school PC).

---

## 6. Authority Boundary

| Owned by Lead Engineer / Experience Owner | **NEEDS ORGANISATIONAL APPROVAL** |
| :--- | :--- |
| Technical architecture, UI/UX flows, design tokens | Student safeguarding policy & incident escalation |
| Project templates (P01–P04) and Pixel Icon Studio logic | Legal compliance (Ethiopian/school data & child protection) |
| Pseudonymous schema design and security controls | Parent/guardian consent wording & opt-out procedures |
| Feasibility test protocols and automated test suites | Data retention schedules & deletion authority |
| Draft policy documents (marked `NEEDS ORGANISATIONAL APPROVAL`) | Third-party data sharing & MIT App Inventor Google/account policy for under-13 learners |
