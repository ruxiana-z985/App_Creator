# Opening Narrative & Beat Sheet (`S02`)

**Document Status:** `PROPOSED` (Stage 3 Experience Specification)  
**Governing Constraint:** `D001` — Short, purposeful narrative intro answering **"What are we building? Why? What do I do next?"** Duration is a **CONFIG VALUE** (`INTRO_BEAT_DURATION_MS`) to be tuned by classroom pilot, **never** a hardcoded "90 seconds". Motion recedes completely once the student enters technical creation (`S05`–`S08`).

---

## Core Questions Answered by the Opening
1. **What are we building?** A real Android mobile app that solves one everyday problem in Addis Ababa, wearing an app icon you pixel-paint yourself.
2. **Why?** Technology isn't just something you tap — today you become the designer who chooses the problem, draws the icon, and wires the button that makes an app respond.
3. **What do I do next?** Pick 1 of 4 projects -> paint your 16×16 icon -> open MIT App Inventor and build your working `Button.Click` action!

---

## Beat Sheet (Configurable Duration Ranges)

| Beat | Question Answered | Visual / Motion Action | Bilingual Caption (`NEEDS NATIVE-SPEAKER REVIEW`) | Duration Range (Config) |
| :--- | :--- | :--- | :--- | :--- |
| **Beat 1: Spark** | *What are we building?* | Clean Gursha Desktop fades in a simple phone frame showing a blank app tile turning into a friendly pixel icon. | **EN:** *"Welcome, App Creator! Today you will design your own icon and build a real working phone app."* <br> **AM:** *"እንኳን ደህና መጡ የመተግበሪያ ፈጣሪ! ዛሬ የራስዎን ምልክት ነድፈው የሚሰራ የስልክ መተግበሪያ ይገነባሉ።"* | `10–20 sec` (Config default: `14000 ms`) |
| **Beat 2: Purpose** | *Why does this matter?* | Four everyday Addis Ababa vignettes slide gently into view (notebook, coin jar, home chores, market basket). | **EN:** *"Great apps solve real problems: tracking homework, saving pocket money, counting chores, or checking shopping totals."* <br> **AM:** *"ጥሩ መተግበሪያዎች እውነተኛ ችግሮችን ይፈታሉ፦ የቤት ስራ፣ የኪስ ገንዘብ፣ የቤት ስራ ውጤት ወይም የገበያ ድምር።"* | `12–25 sec` (Config default: `18000 ms`) |
| **Beat 3: Action** | *What do I do next?* | Three numbered badges pulse gently once (`1. Pick App` -> `2. Paint Icon` -> `3. Build Button.Click`), highlighting the **Choose My App** button. | **EN:** *"Step 1: Pick your project. Step 2: Paint your icon. Step 3: Wire your button in App Inventor!"* <br> **AM:** *"ደረጃ 1፦ ፕሮጀክትዎን ይምረጡ። ደረጃ 2፦ ምልክትዎን ይሳሉ። ደረጃ 3፦ በApp Inventor አዝራሩን ያገናኙ!"* | `12–25 sec` (Config default: `16000 ms`) |
| **Handoff** | Transition to `S03` | Narrative panel recedes; leads straight into the 4 frozen project cards (`S03`). | **EN:** *"Let's pick your app!"* / **AM:** *"መተግበሪያዎን እንምረጥ!"* | Instant / `300ms` fade |

*Total Configurable Intro Range:* **34–70 seconds** (pilot-tunable via environment/config file, e.g., `introConfig.beatDurationsMs`, never hardcoded).

---

## Controls & Accessibility Variants

1. **Always-Visible Controls (`>=44px` targets):**
   - **Skip Intro (`S02 -> S03`):** Immediately jumps straight to `S03 Project Selection`.
   - **Previous / Next Beat:** Lets students read at their own pace without waiting for timers.
   - **Replay:** Restarts Beat 1 cleanly at any time during `S02` (or from a small `?` link on `S03`).
   - **Pause Auto-Advance:** Clicking/focusing any beat control pauses automatic beat advance so slow readers are never rushed.

2. **Reduced-Motion Variant (`prefers-reduced-motion: reduce` OR in-app toggle):**
   - Disables all slide/fade/pulse CSS transitions; swaps beat illustrations instantaneously.
   - Displays all 3 beat steps cleanly as static illustrated cards with manual **Next** / **Choose My App** buttons (no auto-advance jump).

3. **Caption-Only / Low-Bandwidth Variant:**
   - If SVG/raster illustrations fail to load (or user prefers minimal view), renders high-contrast typography cards with numbered step icons (`1`, `2`, `3`) and full EN/Amharic text.
   - **Sound Policy:** Zero background music or autoplay narration; all optional sound cues are **OFF by default**.
