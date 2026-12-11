# Student Task Cards: P03 — Chore Stars

**Starter `.aia` Status:** `UNVERIFIED` on school PCs (`D005` gate OPEN). **Build cleanly from blank in MIT App Inventor using Cards 1–4 below.**  
**Icon Filename:** `gursha-p03-icon-128.png` *(in your `Downloads` folder)*  
*(Amharic translations below marked `NEEDS NATIVE-SPEAKER REVIEW`.)*

---

## Card 1 — Start Blank Project, Upload Icon & Design Screen (`Screen1`)
**English:**
1. In MIT App Inventor, click **Projects > Start new project** and name it `P03_Chore_Stars`.
2. In **Media** (bottom-right), click **Upload File...**, choose `gursha-p03-icon-128.png` from `Downloads`, and click **OK** *(Step `UNVERIFIED` on school PCs)*.
3. Select **Screen1** -> set **Icon** to `gursha-p03-icon-128.png`.
4. Drag these components onto `Screen1`:
   - `ImageIcon` (`Width: 48px`, `Height: 48px`, `Picture`: your PNG)
   - `LabelTitle` (`Text`: `"My Chore Stars"`)
   - `TextBoxChore` (`Hint`: `"Chore finished (e.g. Swept room)"`)
   - `LabelStarSymbols` (`Text`: `"☆"`, `FontSize`: `26`)
   - `LabelStarCount` (`Text`: `"Stars earned: 0"`)
   - `ButtonEarnStar` (`Text`: `"I Did a Chore! (+1 ★)"`)
   - `ButtonResetDay` (`Text`: `"Start New Day"`)
   - `LabelMessage` (`Text`: `"Welcome! Tap when you finish a chore."`)

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
1. **Projects > Start new project** ይጫኑ እና `P03_Chore_Stars` ብለው ይሰይሙ።
2. ከ**Media > Upload File...** ውስጥ `gursha-p03-icon-128.png` ይስቀሉ።
3. `ImageIcon`, `LabelTitle`, `TextBoxChore`, `LabelStarSymbols`, `LabelStarCount`, `ButtonEarnStar`, `ButtonResetDay`, `LabelMessage` ያስቀምጡ።

---

## Card 2 — Program `ButtonEarnStar.Click` in Blocks
**English:**
1. Create two globals: **`initialize global starCount to 0`** and **`initialize global starsText to ""`**.
2. Drag **`when ButtonEarnStar.Click do`** and put inside:
   - `set global starCount to` `(get global starCount + 1)`
   - `set global starsText to` **`join(`** `get global starsText`, `"★ "` **`)`**
   - `set LabelStarSymbols.Text to` `get global starsText`
   - `set LabelStarCount.Text to` **`join(`** `"Stars earned: "`, `get global starCount` **`)`**
   - **`if`** `get global starCount >= 5`
     - **`then`** `set LabelMessage.Text to "5+ Stars! Amazing helper!"`
     - **`else`** `set LabelMessage.Text to "Nice work! Star earned!"`
3. Wire **`when ButtonResetDay.Click do`** to set `starCount = 0`, `starsText = ""`, `LabelStarSymbols.Text = "☆"`, `LabelStarCount.Text = "Stars earned: 0"`.

**አማርኛ (`NEEDS NATIVE-SPEAKER REVIEW`):**
- `starCount = 0` እና `starsText = ""` ይፍጠሩ።
- ቁልፉ ሲጫን `starCount` ላይ `+1` ይጨምሩ፣ `"★ "` ይቀጥሉ፣ እና `starCount >= 5` ሲሆን የምስጋና መልዕክቱን ይቀይሩ።

---

## Card 3 — Test Your App
1. Start the app -> `LabelStarCount` says `"Stars earned: 0"`.
2. Tap `ButtonEarnStar` **once** -> count becomes `1` and `LabelStarSymbols` displays `"★ "`.
3. Tap **4 more times** -> count hits `5`, five stars show, and `LabelMessage` switches to `"5+ Stars! Amazing helper!"`.

---

## Card 4 — Debugging Challenge
- **Challenge:** Suppose the blocks say `set global starCount to (0 + 1)` instead of `(get global starCount + 1)`. Every tap stays stuck at **1**!
- **Fix it:** Replace the fixed `0` inside the `+` block with **`get global starCount`** so every tap adds onto your real count.
