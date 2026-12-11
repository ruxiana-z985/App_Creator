# Facilitator Answer Key: P02 — Pocket-Money Tracker

**Build Mode:** From-blank project (`P02_Pocket_Money`) — `.aia` starter import remains `UNVERIFIED` on school PCs.  
**Core Concept:** Numeric state (`global totalBirr`), `is number?` guard against empty-string `+` crashes, formatted string output.

---

## Working Blocks Reference
```text
initialize global totalBirr to 0

when ButtonAddMoney.Click do
  if is number?(TextBoxAmount.Text) then
    set global totalBirr to (get global totalBirr + TextBoxAmount.Text)
    set LabelBalance.Text to join(get global totalBirr, " Birr")
    set LabelStatus.Text to join("Added ", TextBoxAmount.Text, " Birr!")
    set TextBoxAmount.Text to ""
  else
    set LabelStatus.Text to "Type a number first (e.g. 20)."

when ButtonSpendMoney.Click do
  if is number?(TextBoxAmount.Text) then
    if TextBoxAmount.Text <= get global totalBirr then
      set global totalBirr to (get global totalBirr - TextBoxAmount.Text)
      set LabelBalance.Text to join(get global totalBirr, " Birr")
      set LabelStatus.Text to join("Spent ", TextBoxAmount.Text, " Birr.")
      set TextBoxAmount.Text to ""
    else
      set LabelStatus.Text to "Not enough Birr saved yet!"
  else
    set LabelStatus.Text to "Type a number first (e.g. 20)."
```

---

## Debugging Challenge Answer Key
- **Mistake:** Tapping `+` with an empty `TextBoxAmount.Text` (`""`) raises an App Inventor runtime dialog `"cannot accept the arguments: [0], []"`.
- **What to check:** `NumbersOnly` property in Designer + **`if is number?(TextBoxAmount.Text)`** around arithmetic.
- **S10 3-Level Observation Criteria:**
  - **Level 1:** Input, button, and balance label placed; click updates label text.
  - **Level 2:** Two entries (`50`, `25`) accumulate to `75 Birr`.
  - **Level 3:** Handles empty input cleanly (`is number?` guard) without runtime crash. *(Never claim mastery.)*
