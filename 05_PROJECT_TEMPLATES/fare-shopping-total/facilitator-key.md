# Facilitator Answer Key: P04 — Fare & Shopping Total

**Build Mode:** From-blank project (`P04_Fare_Shopping_Total`) — `.aia` starter import remains `UNVERIFIED` on school PCs.  
**Core Concept:** Two-step arithmetic (`*` for `lineCost = Price * Qty`, `+` for cumulative `grandTotal`), dual numeric validation (`and(is number?, is number?)`).

---

## Working Blocks Reference
```text
initialize global grandTotal to 0
initialize global lineCost to 0
initialize global receiptText to ""

when ButtonCalculateAdd.Click do
  if and( is number?(TextBoxPrice.Text), is number?(TextBoxQty.Text) ) then
    set global lineCost to (TextBoxPrice.Text * TextBoxQty.Text)
    set global grandTotal to (get global grandTotal + get global lineCost)
    set global receiptText to join(
      get global receiptText,
      "\n",
      TextBoxItem.Text,
      " (", TextBoxPrice.Text, " × ", TextBoxQty.Text, ") = ",
      get global lineCost,
      " Birr"
    )
    set LabelReceipt.Text to get global receiptText
    set LabelGrandTotal.Text to join("Grand Total: ", get global grandTotal, " Birr")
    set LabelLastLine.Text to join("Added ", get global lineCost, " Birr!")
    set TextBoxItem.Text to ""
    set TextBoxPrice.Text to ""
    set TextBoxQty.Text to ""
  else
    set LabelLastLine.Text to "Enter both price and quantity!"

when ButtonClearReceipt.Click do
  set global grandTotal to 0
  set global receiptText to ""
  set LabelReceipt.Text to ""
  set LabelGrandTotal.Text to "Grand Total: 0 Birr"
```

---

## Debugging Challenge Answer Key
- **Mistake:** Using `+` instead of `*` for `lineCost` gives `20 + 3 = 23 Birr` instead of `20 × 3 = 60 Birr`.
- **What to check:** Confirm `lineCost` uses **`*`** and `grandTotal` uses **`+`**, and both numeric inputs are guarded with `is number?`.
- **S10 3-Level Observation Criteria:**
  - **Level 1:** Form boxes, button, and output labels placed; click changes `LabelLastLine`.
  - **Level 2:** `Price * Qty` computes accurately for one item (`15 * 2 = 30`).
  - **Level 3:** Accumulates two items cleanly (`30 + 60 = 90`), catches empty inputs, and avoids `+` vs `*` bug. *(Never claim mastery.)*
