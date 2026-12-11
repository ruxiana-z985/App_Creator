# Continuous Improvement Log, Backlog Template & Post-Cohort Review Checklist

**Document Status:** `EXISTING` (Process Template + **`[HYPOTHETICAL]`** Seed Rows Only — Zero Real School Findings Claimed Yet)  
**Guiding Principle:** *"Help requests and long times may show the design needs improving, not that a child is failing."*

---

## 1. Improvement Backlog Template & `[HYPOTHETICAL]` Seed Rows

> **Honest Labelling Notice:** Every row currently seeded below is marked **`[HYPOTHETICAL]`** as an illustrative workflow example until real Grade 7 pilot cohorts run.

| ID | Label | Finding (Metric & Segment) | Possible Cause | Proposed Change | Success Measure | Target Stage & Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `IMP-H01` | **`[HYPOTHETICAL]`** | `mission_skipped` exceeds 35% in `S02` when beat durations use 14s/18s/16s default (`P01`–`P04` combined). | Intro pacing feels slow to learners eager to touch the Pixel Icon Studio, or Beat 2 caption phrasing is too dense. | Shorten `VITE_INTRO_BEAT_DURATION_MS` to `10_000` in pilot config and trim Beat 2 caption to one short sentence. | `mission_completed` rises above 75% without reducing `understood_what_to_do` Likert >= 2.5. | `S02` · `HYPOTHETICAL` |
| `IMP-H02` | **`[HYPOTHETICAL]`** | `help_requested` spikes on `Card 2 · Program Button.Click` (`event_configured` `seen_with_support` > 50% in Amharic sessions). | App Inventor block drawer labels appear in English while task-card explanation uses translated terms without showing exact English block text. | Display exact MIT App Inventor English block names in bold monospace beside Amharic guidance in `projectKits.ts`. | `helpRequestRate` during `S08` drops by >= 20% and `firstActionRate` rises on next cohort. | `S08` · `HYPOTHETICAL` |
| `IMP-H03` | **`[HYPOTHETICAL]`** | `project_selected` shows `<10%` uptake for `P04` (`Fare & Shopping Total`) compared to >30% each for `P01`–`P03`. | `P04` card tagline reads like arithmetic classwork rather than a real daily helper app. | Rewrite `P04` card subtitle with a relatable market-change story and test copy comprehension with 5 Grade 7 students. | All four projects stay within a 15%–35% selection band across `n >= 20` learners. | `S03` · `HYPOTHETICAL` |
| `IMP-H04` | **`[HYPOTHETICAL]`** | `app_inventor_launch_failed` (`unreachable`) exceeds 40% during morning school computer lab block. | School firewall throttles `code.appinventor.mit.edu` or lab Wi-Fi drops mid-handoff. | Pre-distribute `offline-task-cards-bundle.html` onto desktop shortcut and emphasize one-click offline kit on `S07`. | Students still reach `firstActionRate` / `S09` progress check cleanly via offline kit without stalled stations. | `S07`–`S08` · `HYPOTHETICAL` |

---

## 2. Post-Cohort Review Checklist (Facilitator & Curriculum Team)

Run this checklist after every classroom workshop before closing a cohort:

1. **Privacy & Small-N Verification:**
   - [ ] Confirm zero real student names or personal notes appear in exported `event` JSON/CSV files or `/api/events/summary`.
   - [ ] Confirm any subgroup with `< minN` (default `5`) learners remains suppressed in shared summary reports.
   - [ ] Scan local `learning_evidence.facilitatorNote` entries for accidental PII; delete or anonymize any stray names immediately.
2. **Sync & Retention Hygiene:**
   - [ ] Run **Sync Queue Now** when station connectivity is available so all local `pending_sync` rows confirm via idempotent `/api/events/ingest`.
   - [ ] Run **Retention Sweeper** to expire stale failed sync rows (14 days default) and purge raw events/sessions older than the approved retention window (90 days draft — `NEEDS ORGANISATIONAL APPROVAL`).
   - [ ] Verify `facilitator_access_log` has no unexpected denied unlock spikes.
3. **Design-Opportunity Review (Using the 4 Dashboards):**
   - [ ] **Experience Funnel:** Identify the single largest drop-off step between `Session Started -> Project Selected -> Icon Saved -> App Inventor Opened -> First Build Action`.
   - [ ] **Usability:** Inspect high median stage times, `saveFailureRate`, `navigation_reversed`, and `helpRequestRate` as **interface/instruction bugs to fix**, never learner deficits.
   - [ ] **Learning (S10 Verified):** Compare `level1`/`level2`/`level3` and the 7 skills (`skill_1`–`skill_7`) to spot which task card needs clearer visual examples.
   - [ ] **Student Voice:** Review coded Likert scores (`understood_what_to_do`, `know_what_next`, `needed_more_help`, `comfortable_sharing`, `pace_worked`) and D004 format distribution (`show_privately` / `say_out_loud` / `write_it` / `with_facilitator` / `skipped`).
4. **Log Real Actions:**
   - [ ] Add dated findings to Section 1 (clearly distinct from `[HYPOTHETICAL]` rows) with a concrete owner and measurable success check for the next cohort.
