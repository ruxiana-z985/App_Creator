# Technical Feasibility Report — MIT App Inventor & School Environment (D005 Gate)

**Document Status:** EXISTING (Documentary Verification Complete; Runtime On-Site Gate `OPEN`)  
**Verification Date:** 2026-12-11  
**Governing Constraint:** D005 — Verify MIT App Inventor behaviour on real hardware before committing technical architecture.  
**Honest Verdicts Used:** `VERIFIED` | `PARTIAL` | `UNVERIFIED` | `BLOCKED`

> **Important Honesty Note:** Documentary findings below were checked via web search against MIT App Inventor documentation on **2026-12-11**. However, **school network firewall rules, school PC hardware, USB drivers, Android device availability, and account policies in Addis Ababa remain `UNVERIFIED` until `08_TESTING/feasibility-test-protocol.md` is executed on site.**

---

## Executive Summary of Verdicts

| # | Feasibility Question | Documentary Verdict | On-Site School Verdict |
| :--- | :--- | :--- | :--- |
| **1** | Student access paths (Web, Companion, Emulator, USB) | `VERIFIED` (docs) | `UNVERIFIED` |
| **2** | Account requirements, Google age rules & Grade 7 (12–13) suitability | `PARTIAL` (`NEEDS ORGANISATIONAL APPROVAL`) | `UNVERIFIED` |
| **3** | Data received/stored by MIT App Inventor & storage location | `PARTIAL` (retention unknown) | `UNVERIFIED` |
| **4** | Internet connectivity required & offline/self-hosted options | `VERIFIED` (online required; no official offline) | `UNVERIFIED` |
| **5** | Pre-built `.aia` template distribution & exact import steps | `VERIFIED` (procedure documented) | `UNVERIFIED` |
| **6** | Custom PNG icon upload & `Screen1.Icon` procedure + limits | `PARTIAL` (conflicting size guidance) | `UNVERIFIED` |
| **7** | Mid-lesson connection failure behaviour & fallbacks | `PARTIAL` (offline loses cloud save) | `UNVERIFIED` |
| **8** | Automatic export of App Inventor events / progress data | `VERIFIED` (NOT supported natively; Facilitator Check required) | N/A |

---

## Detailed Findings by Question

### 1. How Students Access MIT App Inventor
- **Verdict:** `VERIFIED` (official documentation) / `UNVERIFIED` (on school PCs)
- **Evidence (checked 2026-12-11):**
  - **Web Authoring:** Students open MIT App Inventor in a modern desktop browser at `https://ai2.appinventor.mit.edu/` (or the anonymous code server `https://code.appinventor.mit.edu/`). *(MIT App Inventor Setup Docs, `https://appinventor.mit.edu/explore/ai2/setup`)*
  - **Live Testing — Wi-Fi Companion (Primary Recommended):** MIT recommends installing the **MIT AI2 Companion** app on an Android/iOS device on the same Wi-Fi network (`Connect > AI Companion`, scan QR or enter 6-character code).
  - **Live Testing — Computer Emulator (Legacy / Not Recommended):** Uses `aiStarter` helper software (`http://localhost:8004/_aiStarter/ping`) and a bundled Android emulator (`Connect > Emulator`). Official MIT setup guidance increasingly marks the legacy emulator as under revision / discouraged compared to Companion. *(MIT Setup Emulator Docs, `https://appinventor.mit.edu/explore/ai2/setup-emulator`)*
  - **Live Testing — USB Connection (Android only):** Requires installing `aiStarter` on Windows/macOS/Linux, enabling **Developer Options > USB Debugging** on the Android phone/tablet, and installing manufacturer-specific Windows USB drivers (`Connect > USB`). *(MIT Setup USB Docs, `https://appinventor.mit.edu/explore/ai2/setup-usb`)*
- **Fallback:** If Wi-Fi Companion is blocked by school router client-isolation (AP isolation) and Android devices lack USB drivers, fall back to pre-tested USB debugging on a single facilitator demo device, or test `aiStarter` emulator during on-site protocol Section B2.

---

### 2. Individual Accounts, Account Types & Minimum Age Rules (Grade 7: ~12–13)
- **Verdict:** `PARTIAL` — **NEEDS ORGANISATIONAL APPROVAL**
- **Evidence (checked 2026-12-11):**
  - **Standard Login:** `https://ai2.appinventor.mit.edu/` requires a **Google Account**. MIT App Inventor's Terms of Service defer account age eligibility to Google's terms (`https://appinventor.mit.edu/explore/terms-of-service` — checked via search 2026-12-11).
  - **Google Minimum Age Rule:** Google's standard minimum age to manage one's own Google Account is **13 years old** in most countries (including Ethiopia where no lower national threshold applies; students under 13 require parent-managed Google Family Link or an authorised school **Google Workspace for Education** account with administrator-enabled access). *(Google Account Age Requirements / MIT FAQ)*
  - **Grade 7 Reality:** Grade 7 learners in Addis Ababa are typically **12 to 13 years old** — meaning a meaningful portion of the class is **under 13** and legally/contractually ineligible for self-created personal Google accounts.
  - **Anonymous Alternative (`code.appinventor.mit.edu`):** MIT operates `https://code.appinventor.mit.edu/`, offering **"Continue Without An Account"** which generates a **four-word revisit code** instead of a Google login and avoids collecting student email/name. *(MIT App Inventor Login / Code Server Docs, checked 2026-12-11)*. However, its stability under 30–45 simultaneous classroom logins and whether the school firewall allows it remain **`UNVERIFIED`**.
- **NEEDS ORGANISATIONAL APPROVAL:**
  - School leadership and safeguarding must formally approve **one** of:
    1. School-managed **Google Workspace for Education** student accounts (with parental notice/consent and App Inventor enabled), **OR**
    2. Use of **`code.appinventor.mit.edu`** anonymous revisit codes (facilitator records revisit-code reminders locally without linking PII in App Inventor), **OR**
    3. Shared classroom-station accounts (note: risk of students overwriting each other's projects unless exported as `.aia`).
- **Fallback:** If personal Google accounts cannot be used and `code.appinventor.mit.edu` is blocked or unstable, pre-provisioned school Workspace lab accounts (or local third-party offline server only if formally vetted) are required before pilot launch.

---

### 3. What Data MIT App Inventor Receives and Stores, and Where
- **Verdict:** `PARTIAL` (storage architecture known; exact retention window `UNKNOWN`)
- **Evidence (checked 2026-12-11):**
  - **Project & Profile Storage:** On official MIT servers (`ai2.appinventor.mit.edu` / `code.appinventor.mit.edu`), project definitions (`.scm` layouts, `.blk` blocks, uploaded media assets such as icons) and login identifiers (Google email on `ai2`, or anonymous revisit code on `code`) are stored in **Google Cloud Datastore** in the **United States** under MIT App Inventor infrastructure. *(MIT App Inventor Architecture / Privacy Docs, checked 2026-12-11)*
  - **Telemetry & Logs:** MIT logs standard web usage/telemetry (page visits, interaction controls, IP addresses in server logs). Exact log retention duration and Data Processing Agreement (DPA) terms for Ethiopian schools are **`UNKNOWN`** from public docs.
  - **Built-App Data:** If students only use `Label`, `Button`, `TextBox`, and local `TinyDB`, end-user app data stays on the test device. Students must **NOT** use `CloudDB` (which points to MIT's public US Redis server by default).
- **Mitigation (Logged as D008):** Zero student names, Gursha `learner_id` values, or personal records are ever entered into MIT App Inventor project names, labels, or uploaded assets.
- **Fallback:** Use strictly generic project names (`P01_Homework_Starter`) and `code.appinventor.mit.edu` if approved, eliminating email transmission to MIT entirely.

---

### 4. Internet Connectivity Requirements & Offline / Self-Hosted Options
- **Verdict:** `VERIFIED` (online required for official MIT App Inventor; no official offline version) / `UNVERIFIED` (school bandwidth & self-hosted viability)
- **Evidence (checked 2026-12-11):**
  - **Loading & Authoring:** Active internet connection is **required** to load the GWT/Blockly web IDE from MIT servers.
  - **Saving:** Auto-save writes continuously to MIT's Google Cloud Datastore; if the connection drops, edits remain only in browser memory and fail to sync to the cloud.
  - **Building APK:** Cloud build servers (`buildserver`) compile `.apk` files online — requires internet.
  - **Companion Testing:** Requires local Wi-Fi (same subnet for WebRTC/rendezvous) **plus** initial rendezvous server contact over the internet unless using USB/`aiStarter` after IDE load.
  - **Offline / Self-Hosted Options:** MIT **does not** distribute an official standalone offline desktop app. Open-source community wrappers (`AI2Offline` / local GAE dev server at `localhost:8888`) exist, and MIT source code can be self-hosted, but MIT notes the GAE dev server is not recommended beyond ~40 concurrent users and community forks lag behind official MIT releases and require Java/server maintenance on every PC. *(MIT App Inventor Open Source & Forum Docs, checked 2026-12-11)*
- **Fallback:** Gursha's opening studio (`S01`–`S06`, Pixel Icon Studio, PNG export, Facilitator Check `S10`) runs **100% offline** on the school PC. Only `S08` (App Inventor workspace) requires internet (or a vetted local LAN server if school internet fails feasibility testing).

---

### 5. Pre-Built Project Distribution (`.aia` Import & Exact Steps)
- **Verdict:** `VERIFIED` (official mechanism) / `UNVERIFIED` (on school PCs)
- **Evidence (checked 2026-12-11):**
  - MIT App Inventor projects export and import cleanly as `.aia` files (ZIP archives containing `.scm`, `.blk`, and `/assets`). *(MIT App Inventor Sharing & Exporting Docs, `https://appinventor.mit.edu/explore/ai2/share`)*
- **Exact Manual Import Procedure (each step `UNVERIFIED` on school PCs until tested):**
  1. Distribute the starter file (e.g., `P01_Homework_Starter.aia`) via local Gursha download or USB stick to the student PC's `Downloads` folder. (`UNVERIFIED`)
  2. Open MIT App Inventor (`ai2.appinventor.mit.edu` or `code.appinventor.mit.edu`) and complete login/revisit-code entry. (`UNVERIFIED`)
  3. In the top menu bar, click **Projects** > **Import project (.aia) from my computer...**. (`UNVERIFIED`)
  4. Click **Choose File**, select the `.aia` file from `Downloads`, and click **OK**. (`UNVERIFIED`)
  5. Confirm the project opens in the **Designer** view with starter components visible. (`UNVERIFIED`)
- **Fallback:** If `.aia` upload is blocked by a proxy or slow connection, students create a blank project (`Projects > Start new project`) using a printed 4-component quick-setup card.

---

### 6. Custom PNG Icon Entry (`Screen1.Icon`) & Size/Format Limits
- **Verdict:** `PARTIAL` (procedure documented; exact pixel size/file size limits conflict across community vs official docs -> marked `UNVERIFIED`)
- **Evidence (checked 2026-12-11):**
  - App Inventor accepts **PNG**, **JPG**, and **JPEG** in the Media pane; **PNG** is recommended for crisp pixel-art transparency. *(MIT App Inventor Media / Designer Properties Docs)*
  - `Screen1` exposes an **Icon** property (only available on `Screen1`, not secondary screens) that sets the compiled APK launcher icon.
  - **Size Guidance Conflict:** Community and official tutorials commonly recommend **`512×512` px** square PNG for modern Android builds, while older Android/App Inventor launcher guides cite **`96×96` px** or **`48×48` px** and warn against oversized files (>1 MB) blowing the 30 MB total `.aia` project limit. Therefore, Pixel Icon Studio should export **dual PNGs** (upscaled `512×512` primary + `96×96` compact fallback, crisp nearest-neighbor pixel scaling) and **test both** during the on-site protocol.
- **Exact Manual Procedure (every step `UNVERIFIED` until tested on school hardware):**
  1. In Gursha `S06` (Icon Preview), click **Save Icon (PNG)** to save `gursha-icon-512.png` (and optional `96px`) to `Downloads`. (`UNVERIFIED`)
  2. In MIT App Inventor Designer, locate the **Media** pane (bottom-right). (`UNVERIFIED`)
  3. Click **Upload File...** > **Choose File** > select `gursha-icon-512.png` > click **OK**. (`UNVERIFIED`)
  4. Wait until the filename appears in the Media list. (`UNVERIFIED`)
  5. In the **Components** pane, click **Screen1**. (`UNVERIFIED`)
  6. In the **Properties** pane (far right), scroll to **Icon** (default: `None`). (`UNVERIFIED`)
  7. Click the **Icon** dropdown, select `gursha-icon-512.png`, and click **OK** if prompted. (`UNVERIFIED`)
  8. Note: `Screen1.Icon` affects the built APK home-screen icon, **not** necessarily the live AI2 Companion preview window — verify visibility inside the Designer/APK test. (`UNVERIFIED`)
- **Fallback:** Students can alternatively place their exported PNG into an `Image` component (`Image1.Picture`) on `Screen1` so they immediately see their custom pixel art inside the app interface even without building an APK! *(Recommended dual use: `Screen1.Icon` + visible header `Image1`)*

---

### 7. Mid-Lesson Connection Failure & Fallback Options
- **Verdict:** `PARTIAL` (failure mode known; fallback viability `UNVERIFIED` until drill)
- **Failure Behaviour:**
  - If internet disconnects while MIT App Inventor is already open in Chrome/Firefox, the Designer/Blocks UI stays interactive briefly in browser memory, **but cloud auto-save fails** (warning banner appears), new `.aia` uploads/APK builds fail, and refreshing the tab loses unsaved work since last sync.
- **Layered Fallbacks:**
  1. **Immediate Save Attempt:** Export current work locally (`Projects > Export selected project (.aia) to my computer`) if the browser still holds client state, or wait for reconnect without refreshing the tab.
  2. **USB Starter Distribution:** Facilitator keeps all four `.aia` starters and sample PNG icons on a physical USB drive for rapid offline file transfer once Wi-Fi recovers.
  3. **Offline Continuity Mode (Gursha App):** Because Gursha runs offline, students can still complete Pixel Icon Studio, trace the paper/offline `Button.Click` block diagram card for their project (`P01`–`P04`), and complete a **dry-run conceptual check** with the facilitator, marking `connectivity_fallback_used = true`.

---

### 8. Automatic Export of App Inventor Events or Progress Data
- **Verdict:** `VERIFIED` — **NOT SUPPORTED NATIVELY**
- **Evidence (checked 2026-12-11):**
  - MIT App Inventor provides **no webhook, LMS LTI gradebook API, or real-time event export** for block placements, `Button.Click` tests, or debugging steps inside the student IDE.
  - Therefore, any claim of "automated App Inventor progress tracking" would be false.
- **Design Decision (D003 + D008):**
  - The **Facilitator Check (S10)** inside Gursha is the **sole authoritative verification path** for App Inventor outcomes (`component_placed`, `event_configured`, `test_completed`, `error_corrected`, plus the 7 demonstrable skills).
