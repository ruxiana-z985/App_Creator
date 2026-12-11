# Project Spec: P01 — Homework Due Checker

**Document Status:** `PROPOSED` (Stage 3 Project Specification — Frozen Project P01)  
**Computational Focus:** Text joining, dual text inputs (subject + due day), and growing a visible task list  
**Bilingual Label Review Note:** Amharic UI suggestions marked `NEEDS NATIVE-SPEAKER REVIEW`.

---

## 1. Problem
Grade 7 students juggle multiple subjects (Mathematics, General Science, Amharic, English, Social Studies) and often forget which assignment is due tomorrow until morning assembly.

## 2. App Purpose
A focused single-screen homework reminder app where the student enters a **Subject / Task** and a **Due Day**, taps **Add Homework**, and sees an updated homework checklist on screen (plus a quick confirmation banner).

---

## 3. Main Screen Layout (`Screen1`)
- **Top Header Bar:** Custom student `Image1` icon (48×48) next to title `LabelTitle`: *"Homework Due Checker"* (`የቤት ስራ መከታተያ` — `NEEDS NATIVE-SPEAKER REVIEW`).
- **Input Card:**
  - `TextBoxSubject` (Hint: *"Subject & task (e.g. Math p.24)"*)
  - `TextBoxDue` (Hint: *"Due day (e.g. Tomorrow / Friday)"*)
- **Action Row:**
  - `ButtonAdd` (Text: *"Add Homework"*)
  - `ButtonClear` (Text: *"All Done! Clear List"*, secondary)
- **Output Area:**
  - `LabelStatus` (Shows latest feedback, e.g., `"Welcome! Add your first homework."` -> updates on click)
  - `LabelHomeworkList` (Multi-line list displaying added items, separated by `\n`)

---

## 4. Components Table (MIT App Inventor Designer)

| Component Type | Name | Key Properties |
| :--- | :--- | :--- |
| `Screen1` | `Screen1` | `Title`: `"Homework Due Checker"`, `Icon`: `<student PNG>` (`UNVERIFIED` until protocol B3 passes) |
| `Image` | `ImageIcon` | `Picture`: `<student PNG>`, `Width`: `48px`, `Height`: `48px` |
| `Label` | `LabelTitle` | `Text`: `"Homework Due Checker"`, `FontBold`: `true`, `FontSize`: `20` |
| `TextBox` | `TextBoxSubject` | `Hint`: `"Subject (e.g. Science)"` |
| `TextBox` | `TextBoxDue` | `Hint`: `"Due day (e.g. Tuesday)"` |
| `Button` | `ButtonAdd` | `Text`: `"Add Homework"`, `BackgroundColor`: Cobalt Blue |
| `Button` | `ButtonClear` | `Text`: `"Clear Done"`, `BackgroundColor`: Slate Grey |
| `Label` | `LabelStatus` | `Text`: `"Ready! Add your first homework."` |
| `Label` | `LabelHomeworkList` | `Text`: `"(No homework added yet)"` |

---

## 5. User Action, Event & Expected Response

- **User Action:** Types `"Math Ex 4"` into `TextBoxSubject` and `"Friday"` into `TextBoxDue`, then taps `ButtonAdd`.
- **Event:** `when ButtonAdd.Click do`
- **Expected Response:**
  1. Checks that `TextBoxSubject.Text` is not empty.
  2. Joins the new entry (`"• " + Subject + " — Due: " + Due`) onto `LabelHomeworkList.Text`.
  3. Updates `LabelStatus.Text` to `"Saved: Math Ex 4 (Friday)"`.
  4. Clears both `TextBox` fields so the next homework can be typed cleanly.

---

## 6. `Button.Click` Progression (Step-by-Step Build Path)

1. **Step 1 — First Working Click (Minimal Milestone):**
   - `when ButtonAdd.Click do` -> `set LabelStatus.Text to "Welcome! Homework saved."`
   - *Goal:* Student proves `ButtonAdd.Click` immediately changes a `Label` on screen.
2. **Step 2 — Reading TextBox Input:**
   - Replace fixed string with `join("Saved: ", TextBoxSubject.Text, " — Due: ", TextBoxDue.Text)`.
3. **Step 3 — Building the Multi-Line List:**
   - Initialize global variable `homeworkList` to `""`.
   - On `ButtonAdd.Click`: `set global homeworkList to join(get global homeworkList, "\n• ", TextBoxSubject.Text, " (", TextBoxDue.Text, ")")` -> `set LabelHomeworkList.Text to get global homeworkList`.
   - Clear `TextBoxSubject.Text` and `TextBoxDue.Text` to `""`.
4. **Step 4 — Empty Guard + Clear Button:**
   - Wrap Step 3 in `if not(is empty(TextBoxSubject.Text))` else `set LabelStatus.Text to "Please type a subject first!"`.
   - Wire `ButtonClear.Click` to reset `homeworkList` to `""` and `LabelStatus.Text` to `"All homework cleared!"`.

---

## 7. Test Scenario
1. Launch app; confirm `LabelStatus` reads `"Ready! Add your first homework."`.
2. Leave `TextBoxSubject` blank and tap `ButtonAdd` -> confirm friendly message `"Please type a subject first!"` (no blank bullet added).
3. Enter `"Amharic Essay"` and `"Monday"`, tap `ButtonAdd` -> confirm `"• Amharic Essay (Monday)"` appears in `LabelHomeworkList`, `LabelStatus` updates, and input boxes clear.
4. Enter `"Biology Lab"` and `"Wednesday"`, tap `ButtonAdd` -> confirm **both** lines appear without erasing the first line.

---

## 8. Typical Bug to Debug
- **Starter Bug (Overwriting instead of appending):** `ButtonAdd.Click` sets `LabelHomeworkList.Text` directly to the new text (`set LabelHomeworkList.Text to TextBoxSubject.Text`), so adding a second subject **erases** the first subject.
- **Debugging Task:** Student spots why old homework disappears and uses `join(get global homeworkList, "\n", ...)` so previous entries stay visible.

---

## 9. Learning Outcome
By completing `P01`, the learner demonstrates that text entered into multiple `TextBox` components can be combined with `join`, stored in a variable (`homeworkList`), guarded against empty input, and appended dynamically inside a `Button.Click` event.

---

## 10. Visual Identity & Icon Direction
- **Visual Identity:** Crisp Notebook Cobalt (`#1D4ED8` primary, Warm Paper `#F8FAFC` background, Ink `#0F172A`, Amber Due-Date highlight `#B45309`).
- **Icon Direction (16×16 Pixel Studio):** Bold open exercise book or clipboard with a bright checkmark or pencil stripe — high-contrast silhouettes so lines stay sharp at 48px and 96px.

---

## 11. Facilitator-Verifiable Evidence Rubric (3 Levels)

| Level | Criteria (Observed by Facilitator in `S10`) |
| :--- | :--- |
| **Level 1 — Emerging (Event Wired)** | Student places `TextBox` + `Button` + `Label` and demonstrates `ButtonAdd.Click` changing `LabelStatus.Text` (even with static text or prompt help). |
| **Level 2 — Developing (Dynamic Input)** | Student reads `TextBoxSubject.Text` and `TextBoxDue.Text` into `LabelHomeworkList.Text` on click and explains what each component does. |
| **Level 3 — Complete Lesson Demonstration** | Student appends multiple homework items without overwriting, handles empty input or fixes the starter overwrite bug, and tests 2 subjects cleanly. *(Not a claim of programming mastery.)* |
