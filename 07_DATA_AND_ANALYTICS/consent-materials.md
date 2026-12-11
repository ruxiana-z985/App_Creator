# Draft Consent, Notice & Withdrawal Materials — Gursha Grade 7 Studio

> **IMPORTANT GOVERNANCE BANNER:**  
> **DRAFTS ONLY — `NEEDS ORGANISATIONAL APPROVAL` AND LOCAL LEGAL REVIEW** before distribution to any school, parent/guardian, or student.  
> Amharic text below is additionally flagged **`NEEDS NATIVE-SPEAKER REVIEW`**.

---

## 1. Parent / Guardian Information & Consent Notice (`DRAFT`)

**Program:** Gursha Grade 7 App Creator Challenge *(Workshop Pilot)*  
**Purpose:** During a single classroom session, students choose one of four everyday app projects, design a 16×16 app icon, and build a simple `Button.Click` app using MIT App Inventor (or offline printed/HTML task cards).

### What Information Is Collected & Where It Stays
- **Station Name Roster (`GurshaIdentityVault`):** Your child's display name is used **only on the classroom computer** so they can confirm their seat (`S01`). It is **never** sent into workshop analytics or exported telemetry.
- **Learning Activity & Optional Feedback (`GurshaSessionDB`):** Recorded under a pseudonymous seat code (for example `LRN-COHORT-SEAT01`). Includes which project card they selected, coarse step completion times, facilitator check-in observations (single-lesson demo only — **not** a grade or permanent skill profile), and optional 5-question workshop feedback.
- **No Audio, Video, or Third-Party Tracking:** Nothing is recorded by camera or microphone. No third-party advertising or analytics trackers are used (`D010`).
- **MIT App Inventor:** If the school uses online MIT App Inventor (`D005` school-site check), students are instructed **never** to type their real names or personal details inside their app screens (`D008`).
- **Draft Retention Schedule (`NEEDS ORGANISATIONAL APPROVAL`):** Raw session events are reviewed within **90 days** of the workshop and then permanently deleted or converted into anonymous group totals (groups smaller than 5 learners are never broken down).

---

## 2. Student-Friendly Explanation (`DRAFT`)

### English (Grade 7 Reading Level)
> Today you are going to design an icon and build a small button-click app.
> 1. **Your name stays on this computer:** When you tap your name card, this app creates a seat code (like `Seat-01`) so your work is saved if the computer restarts.
> 2. **No tests, no cameras, no microphones:** We never record your voice or face. Taking your time or asking for help is totally normal — help requests help *us* make the lesson clearer!
> 3. **Sharing & feedback are always your choice:** At the end, you can skip the *"Tell us about your app"* step or the 5 quick feedback questions anytime without losing anything.
> 4. **You can ask to remove your data:** Tell your teacher or facilitator if you want your saved work and seat data deleted from this computer.

### Amharic / አማርኛ (`DRAFT — NEEDS NATIVE-SPEAKER REVIEW`)
> ዛሬ የራስዎን አነስተኛ መተግበሪያ ምልክት (icon) እና ቁልፍ ሲነካ የሚሰራ መተግበሪያ ይሰራሉ።
> 1. **ስምዎ በዚህ ኮምፒውተር ላይ ብቻ ይቆያል፦** ስምዎን ሲመርጡ ስራዎ እንዳይጠፋ በሚስጥራዊ የመቀመጫ መለያ ይቀመጣል።
> 2. **ካሜራ ወይም ማይክሮፎን አይቀዳም፦** ድምፅዎም ሆነ ምስልዎ በፍጹም አይቀረጽም። እርዳታ መጠየቅ መልካም ነው — ትምህርቱን እንድናሻሽል ይረዳናል።
> 3. **ማስረዳት እና አስተያየት መስጠት በፍቃድዎ ነው፦** የመጨረሻውን ማብራሪያ ወይም አስተያየት በማንኛውም ጊዜ መዝለል (Skip) ይችላሉ።
> 4. **መረጃዎን ማስወገድ ይችላሉ፦** ስራዎ ከዚህ ኮምፒውተር እንዲሰረዝ ከፈለጉ ለመምህርዎ ወይም ለአስተባባሪዎ ይንገሩ።

---

## 3. Withdrawal, Data Export & Deletion Process (`DRAFT`)

Parents, guardians, or students may withdraw consent or request data access/deletion **at any time, for any reason, with zero academic or participation penalty**:
1. **How to Request:** Inform the classroom facilitator or school coordinator using the student's cohort and seat label (or name on the local station).
2. **Export Before Deletion (Optional):** The facilitator opens PIN-gated **Facilitator Mode -> Privacy Controls** and clicks **Export Learner Data (JSON)** to provide a copy of the learner's saved pixel icon, evidence, and session record.
3. **Immediate Cascade Deletion:** The facilitator clicks **Delete Learner (Cascade)**, which permanently erases all matching records across `GurshaIdentityVault` (`identityMappings`) and every table in `GurshaSessionDB` (`learner`, `session`, `student_project`, `project_asset`, `learning_evidence`, `feedback`, `event`, `pending_sync`), and records a pseudonymous deletion entry in `facilitator_access_log`.

---

## 4. Separate Optional Consent — Photos, Media & Showcase (`DRAFT`)

> **SEPARATE OPT-IN REQUIRED (`NEEDS ORGANISATIONAL APPROVAL`):** Participating in the coding workshop **does NOT require** agreeing to photos, screenshots, or showcase display.

- [ ] **YES**, I give permission for anonymized screenshots of my child's pixel icon or App Inventor screen (with zero names or faces shown) to be included in internal teacher training or a school showcase.
- [ ] **NO**, please keep my child's work strictly offline on the classroom computer only.

*Parent / Guardian Signature:* `______________________` &nbsp;&nbsp; *Date:* `____________` &nbsp;&nbsp; *Student Assent:* `______________________`
