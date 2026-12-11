# Student Task Cards: P04 — Fare & Shopping Total

**Starter `.aia` Status:** `UNVERIFIED` on school PCs (`D005` gate OPEN). **Build cleanly from blank in MIT App Inventor using Cards 1–4 below.**  
**Icon Filename:** `gursha-p04-icon-128.png` *(in your `Downloads` folder)*  
*(Amharic translations below marked `NEEDS NATIVE-SPEAKER REVIEW`.)*

---

## Card 1 — Start Blank Project, Upload Icon & Design Screen (`Screen1`)
**English:**
1. In MIT App Inventor, click **Projects > Start new project** and name it `P04_Fare_Shopping_Total`.
2. In **Media** (bottom-right), click **Upload File...**, pick `gursha-p04-icon-128.png` from `Downloads`, and click **OK** *(Step `UNVERIFIED` on school PCs)*.
3. Select **Screen1** -> set **Icon** to `gursha-p04-icon-128.png`.
4. Drag these components onto `Screen1`:
   - `ImageIcon` (`Width: 48px`, `Height: 48px`, `Picture`: your PNG)
   - `LabelTitle` (`Text`: `"Fare & Shopping Total"`)
   - `TextBoxItem` (`Hint`: `"Item or taxi route (e.g. Notebook)"`)
   - `TextBoxPrice` (check **`NumbersOnly`**, `Hint`: `"Price for 1 (Birr)"`)
   - `TextBoxQty` (check **`NumbersOnly`**, `Hint`: `"Quantity (e.g. 3)"`)
   - `ButtonCalculateAdd` (`Text`: `"Add to Total"`)
   - `ButtonClearReceipt` (`Text`: `"New List"`)
   - `LabelLastLine` (`Text`: `"Welcome! Enter price and quantity."`)
   - `LabelReceipt` (`Text`: `""`)
   - `LabelGrandTotal` (`Text`: `"Grand Total: 0 Birr"`, `FontSize`: `22`, `FontBold`: `true`)

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
1. **Projects > Start new project** ይጫኑ እና `P04_Fare_Shopping_Total` ብለው ይሰይሙ።
2. ከ**Media > Upload File...** ውስጥ `gursha-p04-icon-128.png` ይስቀሉ።
3. `TextBoxItem`, `TextBoxPrice` (`NumbersOnly`), `TextBoxQty` (`NumbersOnly`), `ButtonCalculateAdd`, `ButtonClearReceipt`, `LabelLastLine`, `LabelReceipt`, `LabelGrandTotal` ያስቀምጡ።

---

## Card 2 — Program `ButtonCalculateAdd.Click` in Blocks
**English:**
1. Create **`initialize global grandTotal to 0`**, **`initialize global lineCost to 0`**, and **`initialize global receiptText to ""`**.
2. Drag **`when ButtonCalculateAdd.Click do`** and put inside:
   - **`if`** `and(is number?(TextBoxPrice.Text), is number?(TextBoxQty.Text))`
     - **`then`**:
       - `set global lineCost to` **`(TextBoxPrice.Text * TextBoxQty.Text)`** *(Use **multiply `*`**, NOT `+`!)*
       - `set global grandTotal to` `(get global grandTotal + get global lineCost)`
       - `set global receiptText to` **`join(`** `get global receiptText`, `"\n"`, `TextBoxItem.Text`, `" ("`, `TextBoxPrice.Text`, `" × "`, `TextBoxQty.Text`, `") = "`, `get global lineCost`, `" Birr"` **`)`**
       - `set LabelReceipt.Text to` `get global receiptText`
       - `set LabelGrandTotal.Text to` **`join(`** `"Grand Total: "`, `get global grandTotal`, `" Birr"` **`)`**
       - `set LabelLastLine.Text to` **`join(`** `"Added "`, `get global lineCost`, `" Birr!"` **`)`**
       - Clear `TextBoxItem`, `TextBoxPrice`, and `TextBoxQty`
     - **`else`**:
       - `set LabelLastLine.Text to "Enter both price and quantity!"`
3. Wire **`when ButtonClearReceipt.Click do`** to reset `grandTotal = 0`, `receiptText = ""`, `LabelReceipt.Text = ""`, `LabelGrandTotal.Text = "Grand Total: 0 Birr"`.

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
- `grandTotal = 0`, `lineCost = 0`, `receiptText = ""` ይፍጠሩ።
- `when ButtonCalculateAdd.Click do` ሲጫን `Price * Qty` አባዝተው (`*` እንጂ `+` አይደለም!) ወደ `grandTotal` ይደምሩና ዝርዝሩን ያሳዩ።

---

## Card 3 — Test Your App
1. Leave `TextBoxQty` blank, type `20` in Price, tap `ButtonCalculateAdd` -> confirm `"Enter both price and quantity!"` appears without crashing.
2. Enter `"Taxi"`, Price `15`, Qty `2`, tap `ButtonCalculateAdd` -> receipt shows `"Taxi (15 × 2) = 30 Birr"`, Grand Total shows `"Grand Total: 30 Birr"`.
3. Enter `"Bread"`, Price `20`, Qty `3`, tap `ButtonCalculateAdd` -> Grand Total becomes **`"Grand Total: 90 Birr"`** (`30 + 60`).

---

## Card 4 — Debugging Challenge
- **Challenge:** Watch out! If someone accidentally drags the **`+` (plus)** math block instead of **`*` (multiply)** for `lineCost`, buying **3 loaves of bread at 20 Birr each** shows `23 Birr` instead of `60 Birr`!
- **Fix it:** Test with Price `20` and Qty `3`. If it outputs `23`, swap the `+` math block for **`*` (multiply)** on `lineCost` while keeping `+` on `grandTotal`.
