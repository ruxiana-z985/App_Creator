# User Flows — Gursha Grade 7 App Creator Challenge

**Document Status:** `PROPOSED` (Stage 3 Experience Specification)

---

## 1. End-to-End Student Happy Path (`S01` -> `S10`)

```mermaid
flowchart TD
    S01[S01: Student Identity & Language/A11y Setup] --> S02[S02: Gursha Desktop & Mission Intro]
    S02 -->|Beat completes or Skip| S03[S03: Choose 1 of 4 Frozen Projects]
    S02 -->|Replay| S02
    S03 --> S04[S04: Project Confirmation & Build Preview]
    S04 -->|Change choice| S03
    S04 -->|Start Icon Studio| S05[S05: Pixel Icon Studio 16x16]
    S05 --> S06[S06: Icon Preview & PNG Export]
    S06 -->|Edit icon| S05
    S06 -->|PNG saved locally| S07[S07: App Inventor Handoff Checklist]
    S07 -->|Opens external tab| S08[S08: MIT App Inventor External Workspace]
    S08 -->|Returns to Gursha tab| S09[S09: Lesson Progress & Optional Explanation]
    S09 -->|Ready for check| S10[S10: Facilitator Check & Verification]
    S10 --> FB[Optional Skippable Student Feedback]
    FB -->|Submit or Skip| END([Lesson Session Closed Cleanly])
```

---

## 2. Accessibility & Language Preference Flow (Global Header)

```mermaid
flowchart LR
    HDR[Global Top Bar on S01-S10] --> LANG[Language Toggle: EN <-> አማርኛ]
    HDR --> MOT[Motion Toggle: Standard <-> Reduced Motion]
    HDR --> SND[Audio Toggle: Off Default <-> Muted/On]
    LANG -->|Updates i18n dictionary + localStorage pref| UI[Live Re-render without losing session state]
    MOT -->|Overrides animation config + respects OS prefers-reduced-motion| UI
    SND -->|Never auto-plays audio| UI
```

---

## 3. App Inventor Launch & Connectivity Fallback Flow (`S07`–`S08`)

```mermaid
flowchart TD
    S07[S07: App Inventor Handoff] --> NET{Internet & App Inventor reachable?}
    NET -->|Yes| ACC{Approved Account Path?}
    ACC -->|Google Workspace Edu| AI2[Open ai2.appinventor.mit.edu]
    ACC -->|Anonymous Code Server| CODE[Open code.appinventor.mit.edu + record 4-word code locally on paper]
    AI2 --> IMP[Import .aia or Create New + Upload PNG to Screen1.Icon]
    CODE --> IMP
    IMP --> BLD[Design UI + Wire Button.Click + Test on Companion/USB]
    NET -->|No / Drops mid-lesson| FBK[Activate Offline Fallback Mode]
    FBK --> USB[Copy .aia + PNG via USB when LAN/net returns OR use Printed Block Card]
    FBK --> S09[Proceed to S09/S10 Conceptual & Paper Verification]
    BLD --> S09
```

---

## 4. Facilitator Verification & Optional Explanation Flow (`S09`–`S10`)

```mermaid
flowchart TD
    S09[S09: Student selects Check Readiness] --> EXP{Optional Explanation D004}
    EXP -->|Skip| S10[S10: Facilitator Check]
    EXP -->|Private demo / Oral / Written / Supported| S10
    S10 --> PIN[Facilitator enters Station PIN]
    PIN --> VER[Inspect live/screen App Inventor Button.Click + Ask Question-First Prompts]
    VER --> LOG[Mark 7-skill checklist + Assistance Level: None / Prompted / Guided]
    LOG --> SAVE[(Save Pseudonymous Evidence Record Locally)]
    SAVE --> FB[Optional Student Feedback - Skip always enabled]
```
