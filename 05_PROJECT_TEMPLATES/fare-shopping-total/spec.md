# Project Spec: P04 — Fare & Shopping Total

**Document Status:** `PROPOSED` (Stage 3 Project Specification — Frozen Project P04)  
**Computational Focus:** Multiplication (`unitPrice × quantity`) + cumulative receipt sum (`runningTotal`) in Birr (ETB)  
**Bilingual Label Review Note:** Amharic UI suggestions marked `NEEDS NATIVE-SPEAKER REVIEW`.

---

## 1. Problem
Whether taking a shared minibus taxi/bus or buying several items at a neighborhood shop (e.g., 3 exercise books at 45 Birr each plus 2 rides at 15 Birr), calculating item subtotals and a combined total in your head can lead to mistakes with change.

## 2. App Purpose
A clean everyday **Fare & Shopping Calculator** where the student enters an **Item/Trip name**, **Price per 1 (Birr)**, and **Quantity**, taps **Add to Total**, and sees the item subtotal (`Price × Quantity`) added onto a running receipt total.

---

## 3. Main Screen Layout (`Screen1`)
- **Top Header Bar:** Custom student `ImageIcon` (48×48) + `LabelTitle`: *"Fare & Shopping Total"* (`የትራንስፖርት እና የግብይት ድምር` — `NEEDS NATIVE-SPEAKER REVIEW`).
- **Input Form:**
  - `TextBoxItem` (Hint: *"Item or trip (e.g. Bus / Notebook)"*)
  - `TextBoxPrice` (`NumbersOnly`: `true`, Hint: *"Price for 1 in Birr (e.g. 15)"*)
  - `TextBoxQty` (`NumbersOnly`: `true`, Hint: *"How many? (e.g. 2)"*)
- **Action Row:**
  - `ButtonCalculateAdd` (Text: *"Add to Total"*)
  - `ButtonClearReceipt` (Text: *"New List"*)
- **Receipt & Total Area:**
  - `LabelLastLine` (Text: `"Welcome! Enter price and quantity."`)
  - `LabelReceipt` (Shows lines like `"Bus (15 x 2) = 30 Birr"`)
  - `LabelGrandTotal` (Large bold: `"Grand Total: 0 Birr"`)

---

## 4. Components Table (MIT App Inventor Designer)

| Component Type | Name | Key Properties |
| :--- | :--- | :--- |
| `Screen1` | `Screen1` | `Title`: `"Fare & Shopping Total"`, `Icon`: `<student PNG>` (`UNVERIFIED` until protocol B3 passes) |
| `Image` | `ImageIcon` | `Picture`: `<student PNG>`, `Width`: `48px`, `Height`: `48px` |
| `Label` | `LabelTitle` | `Text`: `"Fare & Shopping Total"`, `FontBold`: `true`, `FontSize`: `20` |
| `TextBox` | `TextBoxItem` | `Hint`: `"Item or fare (e.g. Taxi)"` |
| `TextBox` | `TextBoxPrice` | `NumbersOnly`: `true`, `Hint`: `"Unit price (Birr)"` |
| `TextBox` | `TextBoxQty` | `NumbersOnly`: `true`, `Hint`: `"Quantity (e.g. 2)"` |
| `Button` | `ButtonCalculateAdd` | `Text`: `"Add to Total"`, `BackgroundColor`: Warm Crimson / Teal |
| `Button` | `ButtonClearReceipt` | `Text`: `"Clear"`, `BackgroundColor`: Slate |
| `Label` | `LabelLastLine` | `Text`: `"Welcome! Enter price and quantity."` |
| `Label` | `LabelReceipt` | `Text`: `""` |
| `Label` | `LabelGrandTotal` | `Text`: `"Grand Total: 0 Birr"`, `FontBold`: `true`, `FontSize`: `24` |

---

## 5. User Action, Event & Expected Response

- **User Action:** Enters `"Notebook"`, Price `45`, Qty `3`, and taps `ButtonCalculateAdd`.
- **Event:** `when ButtonCalculateAdd.Click do`
- **Expected Response:**
  1. Validates both `TextBoxPrice.Text` and `TextBoxQty.Text` are numbers.
  2. Multiplies `lineCost = Price × Qty` (`45 × 3 = 135`).
  3. Adds `lineCost` to `grandTotal`.
  4. Appends `"Notebook (45 x 3) = 135 Birr"` to `LabelReceipt.Text`.
  5. Updates `LabelGrandTotal.Text` to `join("Grand Total: ", get global grandTotal, " Birr")` and `LabelLastLine.Text` to `"Added 135 Birr!"`.

---

## 6. `Button.Click` Progression (Step-by-Step Build Path)

1. **Step 1 — First Working Click (Minimal Milestone):**
   - `when ButtonCalculateAdd.Click do` -> `set LabelLastLine.Text to "Welcome! Calculating total..."`
2. **Step 2 — Multiplication (`Price × Qty`):**
   - Create local/global `lineCost`: `set lineCost to (TextBoxPrice.Text * TextBoxQty.Text)`.
   - Display `set LabelLastLine.Text to join("Item cost: ", lineCost, " Birr")`.
3. **Step 3 — Running Grand Total (`+`) & Receipt:**
   - Initialize global `grandTotal` to `0` and `receiptText` to `""`.
   - On `ButtonCalculateAdd.Click`: `set global grandTotal to (get global grandTotal + lineCost)` -> update `LabelGrandTotal.Text` and append line to `LabelReceipt.Text`.
4. **Step 4 — Input Validation & Clear Receipt:**
   - Guard with `if (is number(TextBoxPrice.Text) and is number(TextBoxQty.Text))` else `"Enter both price and quantity!"`.
   - Wire `ButtonClearReceipt.Click` to reset `grandTotal = 0`, `receiptText = ""`, `LabelGrandTotal.Text = "Grand Total: 0 Birr"`.

---

## 7. Test Scenario
1. Start app; `LabelGrandTotal` shows `"Grand Total: 0 Birr"`.
2. Leave `TextBoxQty` blank, type `20` in `TextBoxPrice`, tap `ButtonCalculateAdd` -> confirm friendly message `"Enter both price and quantity!"` (no runtime crash).
3. Enter `"Taxi"`, Price `15`, Qty `2`, tap `ButtonCalculateAdd` -> receipt shows `"Taxi (15 x 2) = 30 Birr"`, Grand Total shows `"Grand Total: 30 Birr"`.
4. Enter `"Bread"`, Price `20`, Qty `3`, tap `ButtonCalculateAdd` -> Grand Total updates to `"Grand Total: 90 Birr"` (`30 + 60`).

---

## 8. Typical Bug to Debug
- **Starter Bug (Addition instead of Multiplication):** `ButtonCalculateAdd.Click` uses `TextBoxPrice.Text + TextBoxQty.Text` instead of `TextBoxPrice.Text * TextBoxQty.Text`, so 3 items at 20 Birr each computes `23 Birr` instead of `60 Birr`!
- **Debugging Task:** Student tests with `20` and `3`, notices `23` is wrong, inspects the math block, and swaps `+` for `*` (multiplication) for `lineCost` while keeping `+` for `grandTotal`.

---

## 9. Learning Outcome
By completing `P04`, the learner demonstrates composing two arithmetic operations (`*` for line subtotal, `+` for cumulative grand total), multi-input validation, and formatted receipt string construction inside `Button.Click`.

---

## 10. Visual Identity & Icon Direction
- **Visual Identity:** Market Terracotta & Teal (`#0F766E` primary, Soft Ivory `#FAF9F6` background, Charcoal `#1F2937`, Rust Accent `#B91C1C`).
- **Icon Direction (16×16 Pixel Studio):** Woven market basket (`ዘንቢል`) or minibus taxi silhouette with a small Birr/calculator badge.

---

## 11. Facilitator-Verifiable Evidence Rubric (3 Levels)

| Level | Criteria (Observed by Facilitator in `S10`) |
| :--- | :--- |
| **Level 1 — Emerging (Event Wired)** | Student places Price/Qty boxes, `ButtonCalculateAdd`, and output labels, and shows `ButtonCalculateAdd.Click` updating `LabelLastLine.Text`. |
| **Level 2 — Developing (Multiplication Subtotal)** | Student calculates `Price * Qty` accurately for one item (`15 * 2 = 30`) and updates the screen label. |
| **Level 3 — Complete Lesson Demonstration** | Student accumulates two distinct items into `grandTotal` (`30 + 60 = 90`), fixes the `+` vs `*` starter bug, and guards against blank inputs. *(Not a claim of mastery.)* |
