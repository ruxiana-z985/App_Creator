# Facilitator Answer Key: P01 — Homework Due Checker

**Build Mode:** From-blank project (`P01_Homework_Checker`) — `.aia` starter import remains `UNVERIFIED` on school PCs.  
**Core Concept:** Text concatenation (`join`), empty-input guard, multi-line list state (`global homeworkList`).

---

## Working Blocks Reference
```text
initialize global homeworkList to ""

when ButtonAdd.Click do
  if not( is empty?(TextBoxSubject.Text) ) then
    set global homeworkList to join(
      get global homeworkList,
      "\n• ",
      TextBoxSubject.Text,
      " — Due: ",
      TextBoxDue.Text
    )
    set LabelHomeworkList.Text to get global homeworkList
    set LabelStatus.Text to join("Saved: ", TextBoxSubject.Text)
    set TextBoxSubject.Text to ""
    set TextBoxDue.Text to ""
  else
    set LabelStatus.Text to "Please type a subject first!"

when ButtonClear.Click do
  set global homeworkList to ""
  set LabelHomeworkList.Text to ""
  set LabelStatus.Text to "All homework cleared!"
```

---

## Debugging Challenge Answer Key
- **Mistake:** Setting `LabelHomeworkList.Text` directly to `TextBoxSubject.Text` overwrites the label on every tap so the first assignment disappears.
- **What to look for when helping a student:** Check that `join` uses **`get global homeworkList`** as its first socket, followed by `"\n• "` so each item prints on a new line.
- **S10 3-Level Observation Criteria:**
  - **Level 1:** `TextBox`, `ButtonAdd`, and `Label` placed; tap changes text.
  - **Level 2:** Reads both text boxes into output on click.
  - **Level 3:** Appends >=2 assignments cleanly without overwriting + handles empty input. *(Never claim mastery.)*
