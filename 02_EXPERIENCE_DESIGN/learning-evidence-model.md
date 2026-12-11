# Learning Evidence Model — Seven Demonstrable Skills

**Document Status:** `PROPOSED` (Stage 3 Educational Quality Specification)  
**Governing Constraints:** `D003` (milestone + facilitator-verified evidence; no profiling/surveillance), `D004` (optional multi-format student explanation), Anti-Overclaim Rule (single-lesson demonstration is **never** reported as mastery).

---

## Core Principle
A mouse click inside Gursha or an `.aia` file existing on disk is **not proof of understanding**. Understanding is evidenced when a learner demonstrates a concrete action on screen AND explains or answers a brief diagnostic check with a human facilitator (`S10`).

---

## The Seven Demonstrable Skills & How a Facilitator Verifies Each

| # | Demonstrable Skill | Observable Student Evidence (What Student Does) | How the Facilitator Verifies It (`S10`) | Assistance Levels Recorded |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Identify the problem** | Selects one of `P01`–`P04` and states who/what everyday task it helps with (e.g., *"tracking bus fare and market items in Birr"*). | Ask: *"What everyday problem does your app help solve?"* Verify student describes the real task rather than just reading the card title. | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **2** | **Explain what the app should do** | Describes input -> action -> screen result in plain English or Amharic (or via optional written/private demo per `D004`). | Ask: *"If someone types into your app and taps the button, what should happen?"* | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **3** | **Identify interface components** | Points to and names at least 2 UI components on their App Inventor Designer/Viewer (`Label`, `Button`, `TextBox`, `Image`). | Point to Screen1 and ask: *"Show me where the user types, and show me the button or label."* | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **4** | **Place & configure a component** | Adds or customises components in Designer (e.g., sets clear button `Text`, uploads PNG icon to `Screen1.Icon` or `Image1.Picture`, configures `NumbersOnly` where needed). | Visually inspect Designer Properties + Media pane: confirm component is present with meaningful `Text` / custom icon asset attached. | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **5** | **Connect action to response (`Button.Click`)** | Wires `when Button.Click do` block to update a `Label` (and calculation/list logic per `P01`–`P04`) in the Blocks Editor. | Inspect Blocks tab with student: ask *"Which block runs when the button is tapped, and which label changes?"* | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **6** | **Test the result** | Runs the app (Companion, USB, Emulator, or live step-through if offline fallback) with realistic sample input and observes the output change. | Watch student tap the button with a real test input (e.g., `"Math / Friday"` or `20 + 15`) and confirm the screen updates as expected. | `Independent` / `Prompted` / `Guided` / `Not Yet` |
| **7** | **Identify and correct an error** | Encounters the project's typical starter bug (or an emergent typo/empty-input bug), notices wrong/missing output, and fixes it. | Ask: *"What went wrong the first time (or in the starter bug), and how did you fix it?"* (Verified against the project's `Typical Bug` in `05_PROJECT_TEMPLATES/`). | `Independent` / `Prompted` / `Guided` / `Not Yet` |

---

## Evidence Integrity Rules

1. **Two-Part Record (`D003`):**
   - **System Milestone (Gursha local log):** `icon_exported`, `app_inventor_handoff_viewed`, `self_check_completed`.
   - **Facilitator Verification (`S10`):** The 7 skill statuses + overall `assistance_level` (`none`, `light_prompt`, `guided_walkthrough`) + `offline_fallback_used` boolean.
2. **Optional Explanation Formats (`D004`):**
   - Facilitators accept evidence through **any** of: private 1-on-1 demo at the desk, brief oral answer (English or Amharic), 1–2 sentence written card, or facilitator-supported Q&A.
3. **Reporting Guardrails:**
   - Never aggregate into a "coding aptitude score" or student ranking.
   - Pilot reports state: *"X of N verified students demonstrated Skill #5 (`Button.Click` event connection) with/without prompt during a single 50-minute guided lesson."*
