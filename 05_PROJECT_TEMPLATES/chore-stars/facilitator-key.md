# Facilitator Answer Key: P03 — Chore Stars

**Build Mode:** From-blank project (`P03_Chore_Stars`) — `.aia` starter import remains `UNVERIFIED` on school PCs.  
**Core Concept:** Counter pattern (`variable = variable + 1`), cumulative symbol string (`starsText`), conditional threshold (`>= 5`).

---

## Working Blocks Reference
```text
initialize global starCount to 0
initialize global starsText to ""

when ButtonEarnStar.Click do
  set global starCount to (get global starCount + 1)
  set global starsText to join(get global starsText, "★ ")
  set LabelStarSymbols.Text to get global starsText
  set LabelStarCount.Text to join("Stars earned: ", get global starCount)
  if get global starCount >= 5 then
    set LabelMessage.Text to "5+ Stars! Amazing helper!"
  else
    set LabelMessage.Text to "Nice work! Star earned!"

when ButtonResetDay.Click do
  set global starCount to 0
  set global starsText to ""
  set LabelStarSymbols.Text to "☆"
  set LabelStarCount.Text to "Stars earned: 0"
  set LabelMessage.Text to "Welcome! Tap when you finish a chore."
```

---

## Debugging Challenge Answer Key
- **Mistake:** Putting constant `0 + 1` inside `ButtonEarnStar.Click` instead of `get global starCount + 1` leaves count stuck at `1`.
- **What to check:** Confirm both `set global starCount` reads `get global starCount` and `starsText` uses `join(get global starsText, "★ ")`.
- **S10 3-Level Observation Criteria:**
  - **Level 1:** `ButtonEarnStar.Click` changes label text.
  - **Level 2:** Increments count and `★` row accurately past `1`.
  - **Level 3:** Milestone condition (`>= 5`) + reset work cleanly after 5 taps. *(Never claim mastery.)*
