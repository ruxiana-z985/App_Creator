# Student Task Cards: P02 — Pocket-Money Tracker

**Starter `.aia` Status:** `UNVERIFIED` on school PCs (`D005` gate OPEN). **Build cleanly from blank in MIT App Inventor using Cards 1–4 below.**  
**Icon Filename:** `gursha-p02-icon-128.png` *(in your `Downloads` folder)*  
*(Amharic translations below marked `NEEDS NATIVE-SPEAKER REVIEW`.)*

---

## Card 1 — Start Blank Project, Upload Icon & Design Screen (`Screen1`)
**English:**
1. In MIT App Inventor, click **Projects > Start new project** and name it `P02_Pocket_Money`.
2. In **Media** (bottom-right), click **Upload File...**, choose `gursha-p02-icon-128.png` from `Downloads`, and click **OK** *(Step `UNVERIFIED` on school PCs)*.
3. Select **Screen1** -> set **Icon** to `gursha-p02-icon-128.png`.
4. Drag these components onto `Screen1`:
   - `ImageIcon` (`Width: 48px`, `Height: 48px`, `Picture`: your PNG)
   - `LabelTitle` (`Text`: `"Pocket-Money Tracker"`)
   - `LabelBalance` (`Text`: `"0 Birr"`, `FontSize`: `28`, `FontBold`: `true`)
   - `TextBoxAmount` (check **`NumbersOnly`**, `Hint`: `"Amount in Birr"`)
   - `ButtonAddMoney` (`Text`: `"+ Add Birr"`)
   - `ButtonSpendMoney` (`Text`: `"- Spend Birr"`)
   - `LabelStatus` (`Text`: `"Welcome! Enter Birr to start."`)

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
1. **Projects > Start new project** ይጫኑ እና `P02_Pocket_Money` ብለው ይሰይሙ።
2. ከ**Media > Upload File...** ውስጥ `gursha-p02-icon-128.png` ይስቀሉ።
3. በ`Screen1` ላይ `ImageIcon`, `LabelTitle`, `LabelBalance`, `TextBoxAmount` (`NumbersOnly`), `ButtonAddMoney`, `ButtonSpendMoney`, `LabelStatus` ያስቀምጡ።

---

## Card 2 — Program `ButtonAddMoney.Click` in Blocks
**English:**
1. Switch to **Blocks** view.
2. Create **`initialize global totalBirr to 0`** (from **Variables** + **Math**).
3. Drag **`when ButtonAddMoney.Click do`** and put inside:
   - **`if`** `is number?(TextBoxAmount.Text)`
     - **`then`**:
       - `set global totalBirr to` `(get global totalBirr + TextBoxAmount.Text)`
       - `set LabelBalance.Text to` **`join(`** `get global totalBirr`, `" Birr"` **`)`**
       - `set LabelStatus.Text to` **`join(`** `"Added "`, `TextBoxAmount.Text`, `" Birr!"` **`)`**
       - `set TextBoxAmount.Text to ""`
     - **`else`**:
       - `set LabelStatus.Text to "Type a number first (e.g. 20)."`
4. Wire **`when ButtonSpendMoney.Click do`**: if `is number?(TextBoxAmount.Text)` and `TextBoxAmount.Text <= get global totalBirr`, subtract from `totalBirr` and update `LabelBalance`; otherwise show `"Not enough Birr saved yet!"`.

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
- `global totalBirr` ቁጥር `0` ይፍጠሩ።
- `when ButtonAddMoney.Click do` ሲጫን የገባው ቁጥር መሆኑን በ`is number?` አረጋግጠው ወደ `totalBirr` ይደምሩና `LabelBalance.Text` ላይ `"Birr"` ጋር ያሳዩ።

---

## Card 3 — Test Your App
1. Tap `ButtonAddMoney` with an **empty** box -> confirm `"Type a number first (e.g. 20)."` shows with **zero crash**!
2. Enter `50` and tap `ButtonAddMoney` -> balance updates to `"50 Birr"`.
3. Enter `25` and tap `ButtonAddMoney` -> balance updates to `"75 Birr"`.
4. Enter `30` and tap `ButtonSpendMoney` -> balance updates to `"45 Birr"`.

---

## Card 4 — Debugging Challenge
- **Challenge:** Look! If a student skips **`if is number?(TextBoxAmount.Text)`** and taps `+ Add Birr` when the box is empty, MIT App Inventor crashes with *"The operation + cannot accept the arguments: [0], []"*.
- **Fix it:** Keep **`NumbersOnly`** ticked in Designer **AND** wrap your `+` block inside **`if is number?(TextBoxAmount.Text)`**.
