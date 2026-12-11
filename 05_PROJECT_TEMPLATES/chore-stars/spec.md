# Project Spec: P03 — Chore Stars

**Document Status:** `PROPOSED` (Stage 3 Project Specification — Frozen Project P03)  
**Computational Focus:** Event counter (`starCount + 1`), conditional milestone feedback, and visual star-symbol progression  
**Bilingual Label Review Note:** Amharic UI suggestions marked `NEEDS NATIVE-SPEAKER REVIEW`.

---

## 1. Problem
Helping at home (making coffee/tea setup, sweeping, fetching water, washing dishes, helping younger siblings) often goes unnoticed, and students want a fun, personal way to see their daily helpfulness grow without comparing themselves to classmates.

## 2. App Purpose
A personal Chore Stars counter: the student picks or types a chore they just finished, taps **I Did a Chore! (+1 ★)**, and watches both their star counter and a row of visible stars (`★ ★ ★`) grow on screen alongside encouraging messages. *(Strictly personal — zero peer leaderboards per privacy rules.)*

---

## 3. Main Screen Layout (`Screen1`)
- **Top Header Bar:** Custom student `ImageIcon` (48×48) + `LabelTitle`: *"My Chore Stars"* (`የቤት ስራ ኮከቦቼ` — `NEEDS NATIVE-SPEAKER REVIEW`).
- **Chore Input / Label:**
  - `TextBoxChore` (Hint: *"What chore did you finish? (e.g. Swept room)"*)
- **Star Display Panel:**
  - `LabelStarSymbols` (Large gold/amber text showing stars: e.g., `"★ ★ ★"`)
  - `LabelStarCount` (Text: `"Stars earned: 0"`)
- **Action Row:**
  - `ButtonEarnStar` (Text: *"I Did a Chore! (+1 ★)"*)
  - `ButtonResetDay` (Text: *"Start New Day"*)
- **Encouragement Message:**
  - `LabelMessage` (Text: `"Welcome! Tap when you finish a chore."`)

---

## 4. Components Table (MIT App Inventor Designer)

| Component Type | Name | Key Properties |
| :--- | :--- | :--- |
| `Screen1` | `Screen1` | `Title`: `"Chore Stars"`, `Icon`: `<student PNG>` (`UNVERIFIED` until protocol B3 passes) |
| `Image` | `ImageIcon` | `Picture`: `<student PNG>`, `Width`: `48px`, `Height`: `48px` |
| `Label` | `LabelTitle` | `Text`: `"My Chore Stars"`, `FontBold`: `true`, `FontSize`: `20` |
| `TextBox` | `TextBoxChore` | `Hint`: `"Chore finished (optional)"` |
| `Label` | `LabelStarSymbols` | `Text`: `"☆"`, `FontSize`: `26`, `TextColor`: Warm Gold/Amber |
| `Label` | `LabelStarCount` | `Text`: `"Stars earned: 0"`, `FontSize`: `18` |
| `Button` | `ButtonEarnStar` | `Text`: `"I Did a Chore! (+1 ★)"`, `BackgroundColor`: Warm Plum / Deep Purple |
| `Button` | `ButtonResetDay` | `Text`: `"Start New Day"` |
| `Label` | `LabelMessage` | `Text`: `"Welcome! Tap when you finish a chore."` |

---

## 5. User Action, Event & Expected Response

- **User Action:** Optionally types `"Washed dishes"` in `TextBoxChore` and taps `ButtonEarnStar`.
- **Event:** `when ButtonEarnStar.Click do`
- **Expected Response:**
  1. Increments global variable `starCount` by `1`.
  2. Appends `"★ "` to `starDisplay` text (or resets `"☆"` on first star so it reads `"★ "`).
  3. Updates `LabelStarCount.Text` to `join("Stars earned: ", get global starCount)`.
  4. Updates `LabelMessage.Text` to `"Nice work! Star earned!"` — and when `starCount >= 5`, changes to `"5 Stars! Super helper today!"`.

---

## 6. `Button.Click` Progression (Step-by-Step Build Path)

1. **Step 1 — First Working Click (Minimal Milestone):**
   - `when ButtonEarnStar.Click do` -> `set LabelMessage.Text to "Welcome! Great job helping at home!"`
2. **Step 2 — Counter Increment (`+1`):**
   - Initialize global `starCount` to `0`.
   - On `ButtonEarnStar.Click`: `set global starCount to (get global starCount + 1)` -> `set LabelStarCount.Text to join("Stars earned: ", get global starCount)`.
3. **Step 3 — Visual Star Row:**
   - Initialize global `starsText` to `""`.
   - On `ButtonEarnStar.Click`: `set global starsText to join(get global starsText, "★ ")` -> `set LabelStarSymbols.Text to get global starsText`.
4. **Step 4 — Conditional Milestone (`if >= 5`) & Reset:**
   - Add `if (get global starCount >= 5)` -> `set LabelMessage.Text to "5+ Stars! Amazing helper!"` else `set LabelMessage.Text to join("Nice! Completed: ", TextBoxChore.Text)`.
   - Wire `ButtonResetDay.Click` to reset `starCount` to `0`, `starsText` to `""`, and `LabelStarSymbols.Text` to `"☆"`.

---

## 7. Test Scenario
1. Start app; `LabelStarCount` reads `"Stars earned: 0"`.
2. Tap `ButtonEarnStar` once -> count becomes `1` and `LabelStarSymbols` shows `"★ "`.
3. Tap `ButtonEarnStar` 4 more times -> count reaches `5`, 5 stars are visible, and `LabelMessage` switches to the milestone message `"5+ Stars! Amazing helper!"`.
4. Tap `ButtonResetDay` -> count returns to `0` and star row clears cleanly.

---

## 8. Typical Bug to Debug
- **Starter Bug (Stuck at 1):** `ButtonEarnStar.Click` sets `LabelStarCount.Text` to `join("Stars earned: ", 0 + 1)` using a fixed `0` instead of the `starCount` variable — so tapping the button 5 times always displays `1`.
- **Debugging Task:** Student identifies why the counter never passes `1` and replaces `0` with `get global starCount` inside `set global starCount to ...`.

---

## 9. Learning Outcome
By completing `P03`, the learner demonstrates stateful counter incrementation (`variable = variable + 1`), string symbol accumulation (`★`), and simple conditional branching (`if >= 5`) triggered by `Button.Click`.

---

## 10. Visual Identity & Icon Direction
- **Visual Identity:** Sunset Plum & Marigold (`#6D28D9` primary, Warm Sand `#FFFBEB` background, Deep Ink `#1E1B4B`, Amber Gold `#D97706` for stars).
- **Icon Direction (16×16 Pixel Studio):** Bold 5-point pixel star (or broom + bright star badge) using warm gold and deep plum contrast.

---

## 11. Facilitator-Verifiable Evidence Rubric (3 Levels)

| Level | Criteria (Observed by Facilitator in `S10`) |
| :--- | :--- |
| **Level 1 — Emerging (Event Wired)** | Student places `ButtonEarnStar` and labels, and demonstrates `ButtonEarnStar.Click` changing `LabelMessage.Text` on screen. |
| **Level 2 — Developing (Counter & Stars)** | Student wires `starCount + 1` and updates `LabelStarCount` and `LabelStarSymbols` across multiple clicks without sticking at `1`. |
| **Level 3 — Complete Lesson Demonstration** | Student adds the `>= 5` milestone condition (or `Reset` button), fixes the stuck-at-1 starter bug, and demonstrates 5 clicks cleanly. *(Not a claim of mastery.)* |
