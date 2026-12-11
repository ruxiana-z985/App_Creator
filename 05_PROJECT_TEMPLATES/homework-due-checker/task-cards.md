# Student Task Cards: P01 — Homework Due Checker

**Starter `.aia` Status:** `UNVERIFIED` on school PCs (`D005` gate OPEN). **Build cleanly from blank in MIT App Inventor using Cards 1–4 below.**  
**Icon Filename:** `gursha-p01-icon-128.png` *(in your `Downloads` folder)*  
*(Amharic translations below marked `NEEDS NATIVE-SPEAKER REVIEW`.)*

---

## Card 1 — Start Blank Project, Upload Icon & Design Screen (`Screen1`)
**English:**
1. In MIT App Inventor, click **Projects > Start new project** and name it `P01_Homework_Checker` *(never put your real name!)*.
2. Look at the bottom-right **Media** pane -> click **Upload File...** -> pick `gursha-p01-icon-128.png` from `Downloads` -> click **OK** *(Step `UNVERIFIED` on school PCs)*.
3. Click **Screen1** -> in Properties set **Icon** to `gursha-p01-icon-128.png` *(if unsure, also drag an **Image** onto Screen1 so you see it live!)*.
4. Drag these components onto `Screen1` and rename each clearly:
   - `ImageIcon` (`Width: 48px`, `Height: 48px`, `Picture`: your PNG)
   - `LabelTitle` (`Text`: `"Homework Due Checker"`)
   - `TextBoxSubject` (`Hint`: `"Subject (e.g. Science)"`)
   - `TextBoxDue` (`Hint`: `"Due day (e.g. Friday)"`)
   - `ButtonAdd` (`Text`: `"Add Homework"`)
   - `ButtonClear` (`Text`: `"Clear Done"`)
   - `LabelStatus` (`Text`: `"Ready! Add your first homework."`)
   - `LabelHomeworkList` (`Text`: `""`)

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
1. በMIT App Inventor ውስጥ **Projects > Start new project** ይጫኑ እና `P01_Homework_Checker` ብለው ይሰይሙ።
2. ከታች በስተቀኝ **Media > Upload File...** በመጫን `gursha-p01-icon-128.png` ይስቀሉ።
3. በ`Screen1` ላይ `ImageIcon`, `LabelTitle`, `TextBoxSubject`, `TextBoxDue`, `ButtonAdd`, `ButtonClear`, `LabelStatus`, `LabelHomeworkList` ያስቀምጡ።

---

## Card 2 — Program `ButtonAdd.Click` in Blocks
**English:**
1. Switch to **Blocks** view (top-right).
2. Drag **`initialize global homeworkList to ""`** (from **Variables** + **Text**).
3. Drag **`when ButtonAdd.Click do`** and put these blocks inside:
   - **`if`** `not(is empty(TextBoxSubject.Text))`
     - **`then`**:
       - `set global homeworkList to` **`join(`** `get global homeworkList`, `"\n• "`, `TextBoxSubject.Text`, `" — Due: "`, `TextBoxDue.Text` **`)`**
       - `set LabelHomeworkList.Text to` `get global homeworkList`
       - `set LabelStatus.Text to` **`join(`** `"Saved: "`, `TextBoxSubject.Text` **`)`**
       - `set TextBoxSubject.Text to ""` and `set TextBoxDue.Text to ""`
     - **`else`**:
       - `set LabelStatus.Text to "Please type a subject first!"`
4. Wire **`when ButtonClear.Click do`** to set `global homeworkList` to `""`, `LabelHomeworkList.Text` to `""`, and `LabelStatus.Text` to `"All homework cleared!"`.

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
- `global homeworkList` ባዶ ጽሑፍ ይፍጠሩ።
- `when ButtonAdd.Click do` ሲጫን የትምህርት ሳጥኑ ባዶ ካልሆነ አዲሱን የቤት ስራ ከነባሩ `homeworkList` ጋር በ`join` ያገናኙ እና `LabelHomeworkList.Text` ላይ ያሳዩ።

---

## Card 3 — Test Your App
1. Tap `ButtonAdd` with **nothing typed** -> confirm `LabelStatus` says `"Please type a subject first!"`.
2. Type `"Math Ex 4"` and `"Monday"`, tap `ButtonAdd` -> confirm `"• Math Ex 4 — Due: Monday"` appears.
3. Type `"Biology Lab"` and `"Wednesday"`, tap `ButtonAdd` -> confirm **BOTH** assignments stay visible on screen!

---

## Card 4 — Debugging Challenge
- **Challenge:** Look carefully! If a friend writes `set LabelHomeworkList.Text to TextBoxSubject.Text` directly without `join(get global homeworkList, ...)`, **what happens when they add a second homework?**
- **Fix it:** Make sure your `ButtonAdd.Click` reads `get global homeworkList` first and appends `"\n• "` before setting `LabelHomeworkList.Text`.
