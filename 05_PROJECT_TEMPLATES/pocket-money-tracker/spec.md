# Project Spec: P02 — Pocket-Money Tracker

**Document Status:** `PROPOSED` (Stage 3 Project Specification — Frozen Project P02)  
**Computational Focus:** Numeric-only input, stateful running balance variable (`totalBirr`), addition & subtraction arithmetic  
**Bilingual Label Review Note:** Amharic UI suggestions marked `NEEDS NATIVE-SPEAKER REVIEW`.

---

## 1. Problem
Students receive small amounts of pocket money (e.g., 20 ETB, 50 ETB) and spend a little on snacks or stationery during the week, quickly losing track of how much Birr remains.

## 2. App Purpose
A clear personal Birr balance tracker where the student types an amount in **ETB**, taps **+ Add Money** (or **- Spend Money**), and watches their running total update immediately with a helpful balance message.

---

## 3. Main Screen Layout (`Screen1`)
- **Top Header Bar:** Custom student `ImageIcon` (48×48) + `LabelTitle`: *"Pocket-Money Tracker"* (`የኪስ ገንዘብ መከታተያ` — `NEEDS NATIVE-SPEAKER REVIEW`).
- **Balance Display Card:**
  - `LabelBalanceCaption` (*"Current Balance:"*)
  - `LabelBalance` (Large bold text: `"0 Birr"`)
- **Input & Actions:**
  - `TextBoxAmount` (`NumbersOnly`: `true`, Hint: *"Enter amount in Birr (e.g. 25)"*)
  - `ButtonAddMoney` (Text: *"+ Add Birr"*)
  - `ButtonSpendMoney` (Text: *"- Spend Birr"*, optional step 4)
- **Status Feedback:**
  - `LabelStatus` (Text: `"Welcome! Enter Birr to start tracking."`)

---

## 4. Components Table (MIT App Inventor Designer)

| Component Type | Name | Key Properties |
| :--- | :--- | :--- |
| `Screen1` | `Screen1` | `Title`: `"Pocket-Money Tracker"`, `Icon`: `<student PNG>` (`UNVERIFIED` until protocol B3 passes) |
| `Image` | `ImageIcon` | `Picture`: `<student PNG>`, `Width`: `48px`, `Height`: `48px` |
| `Label` | `LabelTitle` | `Text`: `"Pocket-Money Tracker"`, `FontBold`: `true`, `FontSize`: `20` |
| `Label` | `LabelBalance` | `Text`: `"0 Birr"`, `FontBold`: `true`, `FontSize`: `28`, `TextColor`: Deep Emerald |
| `TextBox` | `TextBoxAmount` | `NumbersOnly`: `true`, `Hint`: `"Amount in Birr"` |
| `Button` | `ButtonAddMoney` | `Text`: `"+ Add Birr"`, `BackgroundColor`: Forest Emerald |
| `Button` | `ButtonSpendMoney` | `Text`: `"- Spend Birr"`, `BackgroundColor`: Terracotta Amber |
| `Label` | `LabelStatus` | `Text`: `"Welcome! Enter Birr to start tracking."` |

---

## 5. User Action, Event & Expected Response

- **User Action:** Types `50` into `TextBoxAmount` and taps `ButtonAddMoney`.
- **Event:** `when ButtonAddMoney.Click do`
- **Expected Response:**
  1. Checks `TextBoxAmount.Text` is a valid non-empty number (`> 0`).
  2. Adds `TextBoxAmount.Text` to global numeric variable `totalBirr`.
  3. Updates `LabelBalance.Text` to `join(get global totalBirr, " Birr")`.
  4. Updates `LabelStatus.Text` to `"Added 50 Birr! Total updated."` and clears `TextBoxAmount.Text`.

---

## 6. `Button.Click` Progression (Step-by-Step Build Path)

1. **Step 1 — First Working Click (Minimal Milestone):**
   - `when ButtonAddMoney.Click do` -> `set LabelStatus.Text to "Welcome! Pocket money updated."`
2. **Step 2 — Accumulating Running Total:**
   - Initialize global `totalBirr` to `0`.
   - On `ButtonAddMoney.Click`: `set global totalBirr to (get global totalBirr + TextBoxAmount.Text)` -> `set LabelBalance.Text to join(get global totalBirr, " Birr")`.
3. **Step 3 — Empty-Input Protection:**
   - Wrap arithmetic in `if is number(TextBoxAmount.Text)` else `set LabelStatus.Text to "Type a number first (e.g. 20)."`.
   - Clear `TextBoxAmount.Text` after valid addition.
4. **Step 4 — Spending & No-Negative Guard (Extension):**
   - Wire `ButtonSpendMoney.Click`: if `TextBoxAmount.Text <= get global totalBirr`, subtract from `totalBirr`; otherwise show `"Not enough Birr saved yet!"` in `LabelStatus`.

---

## 7. Test Scenario
1. Start app; confirm `LabelBalance` displays `"0 Birr"`.
2. Tap `ButtonAddMoney` with an empty box -> confirm friendly warning `"Type a number first (e.g. 20)."` (app does **not** crash with App Inventor arithmetic error).
3. Enter `50` and tap `ButtonAddMoney` -> balance updates to `"50 Birr"`.
4. Enter `25` and tap `ButtonAddMoney` -> balance updates to `"75 Birr"`.
5. (If Step 4 built) Enter `30` and tap `ButtonSpendMoney` -> balance updates to `"45 Birr"`.

---

## 8. Typical Bug to Debug
- **Starter Bug (Missing `is number` check / arithmetic crash):** Clicking `ButtonAddMoney` when `TextBoxAmount.Text` is empty `""` triggers MIT App Inventor's runtime error: *"The operation + cannot accept the arguments: [0], []"*.
- **Debugging Task:** Student discovers why blank input breaks the `+` math block, enables `NumbersOnly = true` in Designer, and adds an `if is number(TextBoxAmount.Text)` guard block.

---

## 9. Learning Outcome
By completing `P02`, the learner demonstrates numeric state persistence in a variable (`totalBirr`), input-type validation (`NumbersOnly` / `is number`), and updating a formatted numeric label inside a `Button.Click` handler.

---

## 10. Visual Identity & Icon Direction
- **Visual Identity:** Mint & Ledger Emerald (`#047857` primary, Cream Ledger `#F7FAF7` background, Dark Charcoal `#111827`, Terracotta `#C2410C` for spend action).
- **Icon Direction (16×16 Pixel Studio):** Pixelated coin stack, wallet, or clay/tin savings box (`ሙዳይ`) with a bold `+` or Birr mark.

---

## 11. Facilitator-Verifiable Evidence Rubric (3 Levels)

| Level | Criteria (Observed by Facilitator in `S10`) |
| :--- | :--- |
| **Level 1 — Emerging (Event Wired)** | Student places `TextBoxAmount`, `ButtonAddMoney`, and `LabelBalance` and demonstrates `ButtonAddMoney.Click` changing a label text on screen. |
| **Level 2 — Developing (Running Sum)** | Student wires `totalBirr = totalBirr + TextBoxAmount.Text` so two consecutive entries (`50`, then `25`) display `75 Birr`. |
| **Level 3 — Complete Lesson Demonstration** | Student prevents the empty-box arithmetic crash (`is number` guard), tests addition cleanly (and optionally subtraction), and explains why the bug happened. *(Not a claim of mastery.)* |
