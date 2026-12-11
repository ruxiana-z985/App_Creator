# Facilitator Journey — Setup, Coaching, Verification & Recovery

**Document Status:** `PROPOSED` (Stage 3 Experience Specification)  
**Target Role:** Classroom ICT Teacher / Gursha Workshop Facilitator (30–45 Grade 7 students)

---

## 1. Pre-Lesson Setup (15–20 Minutes Before Class)
1. **Verify Local Gursha App:** Confirm Gursha Launch Studio opens on all lab PCs (`http://localhost:3000` or local bundle) with **zero internet required** for `S01`–`S07`.
2. **Check Roster & Pseudonyms:** Print or open the **separate** paper/access-controlled Seat-to-Student mapping sheet (`R06` / Privacy Rule). Distribute Cohort Code + Seat Tokens (e.g., `Seat-01` .. `Seat-40`) at desks.
3. **Prepare USB Fallback Kit:** Keep a USB flash drive containing all four starter `.aia` files (`P01`–`P04`), sample PNG icons, and printed 1-page `Button.Click` quick-reference cards.
4. **Verify MIT App Inventor Path:** Confirm whether the session uses approved **Google Workspace Edu** accounts or **`code.appinventor.mit.edu`** (remind students to write down their 4-word revisit code on their desk card, NEVER with their full name inside App Inventor).
5. **Confirm Test Devices:** Check that MIT AI2 Companion devices (or `aiStarter`/USB test station) are charged and connected.

---

## 2. Monitoring During Opening (`S01`–`S06`, ~10 Minutes)
- Walk the room ensuring students switch to **አማርኛ** or **English** comfortably and check that Ge'ez text renders cleanly.
- If a student finishes `S02` early or finds motion distracting, show them the **Skip Intro** / **Reduced Motion** button.
- Around minute 6–7 in Pixel Icon Studio (`S05`), gently encourage students to save their icon (`S06`) so they have ample time for MIT App Inventor (`S08`). Never create countdown panic.

---

## 3. Helping a Stuck Student — The "Question-First" Protocol
**Rule:** Do **not** take the mouse and build the blocks for the student. Ask diagnostic questions first, and record honestly if guided help was given (`D003`):

| Where Student Is Stuck | Question-First Prompt (Do This First) | Next Scaffold (If Still Stuck) |
| :--- | :--- | :--- |
| **Can't pick a project (`S03`)** | *"Which of these 4 problems happens in your week — homework, pocket money, chores, or bus/shopping?"* | Point out 2 concrete examples (`P01` vs `P04`). |
| **Lost exported PNG (`S06`->`S08`)** | *"Where does your browser save downloaded files? Let's check `Downloads`."* | Show `Media > Upload File` once; let student click **OK** and set `Screen1.Icon`. |
| **Button doesn't do anything (`S08`)** | *"When you tap the button, what block is supposed to wake up? Which label name did you tell it to change?"* | Have student point to `Button1.Click` and check `TextBox`/`Label` names side-by-side. |
| **Wrong calculation / bug (`S08`)** | *"What did you expect to see on screen, and what actually showed up?"* | Help student test with simple numbers (e.g., `10` and `2`). |

---

## 4. Verifying Outcomes (`S10` — Target ≤45 Seconds per Student)
1. Student signals readiness (`S09`) and optionally shares how they want to explain their app (`D004`: private 1-on-1 show, short spoken answer, written note, or skip).
2. Facilitator enters the 4-digit **Facilitator PIN** on `S10`.
3. Ask the student to **tap their button in App Inventor** (live on Companion/Emulator, or walk through their Blocks + Designer if testing device is shared at a central station).
4. Verify the **7 demonstrable skills** (`learning-evidence-model.md`) with simple toggles:
   - `Met independently` / `Met with prompt` / `Met with guided help` / `Not yet demonstrated`.
5. Save verification locally. No ranking or public score is shown to the class.

---

## 5. Handling Failures Mid-Lesson
- **Single PC freezes on App Inventor:** Check if `.aia` can be exported; if not, move student to spare station or pair briefly while logging `technical_disruption`.
- **Entire Lab Internet Drops:**
  1. Tell students: *"Do NOT refresh your App Inventor tab!"*
  2. Have students attempt local **Projects > Export (.aia)** if cached in browser memory.
  3. Switch to **Offline Fallback Cards** (trace the 4 components and `Button.Click` blocks on paper/local preview) and run Facilitator Check (`S10`) marked `offline_fallback = true`.
- **Companion Wi-Fi Blocked:** Use a single shared **USB testing station** at the front desk where students load their `.aia` or connect via cable for 30-second verification checks.

---

## 6. Closing the Session
1. Remind students to export their `.aia` backup (`Projects > Export`) or safely store their 4-word revisit code if using `code.appinventor.mit.edu`.
2. Let students complete or skip the 3-tap **Optional Student Feedback** screen without hovering over their shoulder.
3. Export **anonymised session evidence JSON/CSV** (pseudonymous IDs only; no roster names) and safely store/lock away the separate paper seat-mapping sheet per school safeguarding policy (`NEEDS ORGANISATIONAL APPROVAL`).
