# MIT App Inventor On-Site Feasibility Test Protocol (D005 Gate)

**Purpose:** A step-by-step checklist executed by a **facilitator or school IT staff member (no engineering background required)** on the **actual school PCs, Wi-Fi/LAN, and test tablets/phones** in Addis Ababa.  
**Rule:** Do NOT mark any feature ready for classroom deployment until **Sections A–D** are completed and signed off.

---

## Session Metadata (Fill in on site)

- **School / Lab Name:** ___________________________
- **Test Date & Time:** ___________________________
- **Tester Name & Role:** ___________________________
- **Number of Lab PCs Tested Simultaneously:** _____ (Target: simulate full class if possible)
- **Internet Connection Type & Measured Speed:** Download ______ Mbps / Upload ______ Mbps / Ping ______ ms

---

## Pre-Test Hardware & Software Inventory

| Item | Details Observed on Site |
| :--- | :--- |
| **Student PC OS & RAM** (e.g., Windows 10, 4GB RAM) | |
| **Browser Name & Version** (Chrome / Edge / Firefox) | |
| **Screen Resolution & Monitor Condition** (glare/contrast) | |
| **Amharic Font Check:** Can the browser read `አማርኛ` without square boxes (`□□□`)? | [ ] Pass  [ ] Fail |
| **Android Test Devices Available?** (Count & Android version) | |
| **USB Cables / Wi-Fi Router Available?** | |

---

## Section A: Network, Firewall & Account Access

| Step | Action to Take | Expected Result | Pass / Fail | Actual Time / Notes |
| :--- | :--- | :--- | :--- | :--- |
| **A1** | Open `https://ai2.appinventor.mit.edu/` in browser. | Page loads completely without firewall block or SSL warning. | [ ] Pass [ ] Fail | Load time: ___ sec |
| **A2** | Open `https://code.appinventor.mit.edu/` and click **"Continue Without An Account"**. | Opens workspace and displays a **4-word revisit code**. Write down the 4 words. | [ ] Pass [ ] Fail | Revisit code works on reload? [ ] Yes [ ] No |
| **A3** | Test approved account path (Google Workspace for Education OR `code.appinventor.mit.edu`) on **at least 5 PCs at once**. | All 5 PCs reach the App Inventor Designer within 60 seconds without throttling or CAPTCHA lockouts. | [ ] Pass [ ] Fail | |
| **A4** | Record which account path Organisational Leadership approved for students aged 12–13: | [ ] Google Workspace Edu  [ ] `code.appinventor.mit.edu`  [ ] Other: __________ | Org Sign-off: _____ | |

---

## Section B: Project Import, Custom Icon & Live Device Testing

| Step | Action to Take | Expected Result | Pass / Fail | Notes / Errors |
| :--- | :--- | :--- | :--- | :--- |
| **B1** | Click **Projects > Import project (.aia) from my computer**, upload a sample `.aia` file (~50 KB). | Project opens in Designer with starter Screen1 layout visible. | [ ] Pass [ ] Fail | Time: ___ sec |
| **B2a** | **Test Companion (Wi-Fi):** Click **Connect > AI Companion**. Scan QR or type 6-letter code on Android device with MIT AI2 Companion installed. | Companion connects and displays Screen1 within 30 seconds. | [ ] Pass [ ] Fail | (Fail often means school Wi-Fi blocks peer-to-peer/rendezvous) |
| **B2b** | **Test USB (only if Wi-Fi fails):** Launch `aiStarter`, enable Android USB Debugging, click **Connect > USB**. | Phone shows Screen1 without missing-driver error. | [ ] Pass [ ] Fail [ ] N/A | |
| **B2c** | **Test Emulator (only if no Android device):** Launch `aiStarter`, click **Connect > Emulator**. | Virtual Android screen boots and shows Screen1. | [ ] Pass [ ] Fail [ ] N/A | Boot time: ___ sec |
| **B3a** | **Icon Upload (512×512 PNG):** In Designer **Media** pane, click **Upload File...** and upload a `512×512` PNG icon. Select **Screen1** > **Properties > Icon** > choose the PNG. | File uploads cleanly and appears selected in `Screen1.Icon` without error. | [ ] Pass [ ] Fail | |
| **B3b** | **Icon Upload (96×96 PNG):** Repeat B3a with a `96×96` PNG if 512×512 fails or lags. | File uploads and selects cleanly. | [ ] Pass [ ] Fail | |
| **B3c** | **Visible Image Component:** Drag an `Image` component onto Screen1 and set `Picture` to the uploaded PNG. | Custom pixel icon appears visibly inside the live test screen! | [ ] Pass [ ] Fail | |
| **B4** | **Button.Click Test:** In **Blocks**, drag `when Button1.Click do` + `set Label1.Text to "Welcome!"`. Tap button on test device/emulator. | Label text visibly changes to `"Welcome!"`. | [ ] Pass [ ] Fail | |

---

## Section C: Offline Drop & Recovery Drill

| Step | Action to Take | Expected Result | Pass / Fail | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **C1** | While a project is open in App Inventor, **unplug network cable or turn off Wi-Fi** for 60 seconds. | Observe warning message. Do NOT refresh the browser tab. Test if **Projects > Export (.aia)** still downloads locally. | [ ] Pass [ ] Fail | Local `.aia` export worked offline? [ ] Yes [ ] No |
| **C2** | Reconnect Wi-Fi and wait 30 seconds. | Connection recovers; changes save or can be re-imported from `.aia`. | [ ] Pass [ ] Fail | |
| **C3** | Test Gursha local offline mode (simulated unplugged PC). | Local app, Amharic text, and Pixel Icon Studio PNG export work with **zero internet**. | [ ] Pass [ ] Fail | (Run after Stage 4 build) |

---

## Section D: Total Time-to-Launch & Gate Verdict

- **Total measured time from sitting at PC -> logging into App Inventor -> importing `.aia` + icon -> seeing `Screen1` live:** ______ minutes ______ seconds.
- **Overall Gate Recommendation:**
  - [ ] **PASS:** Proceed to full Stage 4+ build with chosen account & testing path.
  - [ ] **PASS WITH FALLBACK:** Wi-Fi Companion blocked -> use USB / `code.appinventor.mit.edu` / LAN fallback.
  - [ ] **BLOCKED:** Critical failure (describe blocker below before writing integration code).

**Blocker / Action Notes:**  
____________________________________________________________________________________  
____________________________________________________________________________________
