# Data Dictionary, Collection Matrix & Privacy Boundary — Gursha Grade 7 Studio

**Document Status:** `EXISTING` (Code-Enforced via `StrictEventSchema` + `GurshaIdentityVault` ESLint Boundary; Organizational Retention & Institutional Legal Sign-Off `NEEDS ORGANISATIONAL APPROVAL`)  
**Governing Decisions:** `D001` (Configurable Intro), `D002` (Accessible Design), `D003` (Milestone + Facilitator Verification; No Profiling/Surveillance), `D004` (Optional Multi-Format Explanation), `D008` (Zero PII in App Inventor), `D009` (Offline-First Local Storage + Same-App Idempotent Sync), `D010` (No Third-Party SDKs/CDNs)

> **Pedagogical Framing Rule:** *"Help requests and long times may show the design needs improving, not that a child is failing."* Single-lesson demonstrations in `S10` are **never** reported as programming mastery.

---

## 1. Two-Database Separation (`D009`) & Retention Policy Draft

| Store | Purpose | Module Access Boundary | Default Retention Draft (`NEEDS ORGANISATIONAL APPROVAL`) |
| :--- | :--- | :--- | :--- |
| **`GurshaIdentityVault`** (`src/storage/identityStore.ts`) | Maps classroom seat tokens to local display names + salted SHA-256 offline facilitator PIN hash. | `LessonPage` (S01), `FacilitatorPage` (roster prep), `FacilitatorCheckStep` (PIN check), `privacyControls` (delete cascade). Never imported by `sessionStore`, `eventLogger`, `syncManager`, or `analytics/*`. | Deleted immediately upon `delete-a-learner` request or at cohort closeout (max **90 days** without explicit renewal — `NEEDS ORGANISATIONAL APPROVAL`). |
| **`GurshaSessionDB`** (`src/storage/sessionStore.ts`) | Stores pseudonymous session state, PNG assets, local learning evidence, coded feedback, strict event queue, `pending_sync`, and `facilitator_access_log`. | Lesson runtime, offline sync manager, aggregate dashboards, privacy controls. | Raw events reviewed within **90 days**, then deleted or aggregated (`NEEDS ORGANISATIONAL APPROVAL`). Failed `pending_sync` entries expire after **14 days** (configurable). |
| **Same-App Ingestion Endpoint** (`/api/events/ingest` via `src/server/eventIngestStore.ts`) | Idempotent server receiver deduplicating on `event_id` without third-party analytics SDKs. | Receives only validated `StrictEventSchema` records (zero free text, zero display names). | Raw ingested events purged after **90 days** via retention sweeper (`NEEDS ORGANISATIONAL APPROVAL`). |

### Field Audit Summary (Removed Unjustified Fields)
- **Removed from `feedback` (`FeedbackRecord`):** `understoodScore`, `enjoyedScore`, `paceScore` — removed as redundant/misaligned duplicates because all five coded items (`understood_what_to_do`, `know_what_next`, `needed_more_help`, `comfortable_sharing`, `pace_worked`) are stored cleanly in `responsesJson`.
- **Prohibited / Never Collected:** Student surname/full legal name in analytics, student email, phone number, home address, exact date of birth, raw User-Agent strings, camera video, microphone audio, or per-pixel click coordinates.

---

## 2. Field-Level Data Dictionary

### 2A. `GurshaIdentityVault` (Local Classroom Station Only)

| Table | Field Name | Type | Purpose | Required? | Source | Retention | Who Can Access | Deletion Path |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `identityMappings` | `learnerId` | `string` (`LRN-*`) | Join key for cascade deletion; matches pseudonymous `learner.learnerId` | Yes | `system` | Cohort lifetime <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator (PIN-gated) & S01 picker | `deleteLearnerCascade` / `deleteLearnerIdentity` |
| `identityMappings` | `cohortId` | `string` | Groups roster cards by classroom cohort | Yes | `facilitator` | Same as above | Facilitator & S01 dropdown | `deleteLearnerIdentity` / station reset |
| `identityMappings` | `seatLabel` | `string` | Seat label shown on S01 confirmation card | Yes | `facilitator` | Same as above | Facilitator & S01 | `deleteLearnerIdentity` |
| `identityMappings` | `displayName` | `string` | Helps Grade 7 student recognize their card locally | Yes | `facilitator` | Never leaves `GurshaIdentityVault`; <= 90 days | Facilitator & local S01 UI only | `deleteLearnerIdentity` |
| `identityMappings` | `isFakeSeed` | `boolean` | Flags `[DEMO FAKE]` seed records prominently | Yes | `system` | Same as above | Local UI | Cleared on cohort purge |
| `identityMappings` | `createdAtIso` | `string` (ISO-8601) | Enables age-based retention audit | Yes | `system` | Same as above | Facilitator | Cleared with row |
| `facilitatorLocalPin` | `id`, `saltHex`, `hashHex`, `updatedAtIso` | `string` | Salted SHA-256 offline PIN verification when server `FACILITATOR_PIN` is unset | Optional | `facilitator` | Until replaced or cleared | Station admin (hash only, never plaintext) | IndexedDB site clear / overwrite |

### 2B. `GurshaSessionDB` — Core Session, Asset, Evidence & Feedback Tables

| Table | Field Name | Type | Purpose | Required? | Source | Retention | Who Can Access | Deletion Path |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cohort` | `cohortId`, `label`, `isIllustrativeDemo`, `createdAtIso` | `string` / `boolean` | Pseudonymous cohort filter & demo banner state | Yes | `facilitator` / `system` | Cohort lifetime (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator & S01 | Station purge |
| `learner` | `learnerId`, `cohortId`, `seatToken`, `createdAtIso` | `string` | Pseudonymous learner anchor (`LRN-<COHORT>-<SEAT>`) | Yes | `system` | <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator (PIN-gated) | `deleteLearnerCascade(learnerId)` |
| `session` | `sessionId`, `learnerId`, `cohortId` | `string` | Links single-lesson session steps and crash recovery | Yes | `system` | <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Active station & Facilitator | `deleteSession` / `deleteLearnerCascade` / `runRetentionSweeper` |
| `session` | `state`, `previousState`, `stage` | `enum` | Explicit state-machine resume (`S01`–`S10`) | Yes | `system` | Same as `session` | Active station & Aggregate dashboards | `deleteLearnerCascade` / `runRetentionSweeper` |
| `session` | `language`, `reducedMotion`, `deviceType` | `en\|am` / `boolean` / `desktop\|tablet\|mobile` | Accessibility preferences & coarse segmentation dimension | Yes | `self-report` / `system` | Same as `session` | Active station & Aggregate dashboards | `deleteLearnerCascade` / `runRetentionSweeper` |
| `session` | `appVersion` | `string` | Tracks release version for usability comparison | Optional | `system` | Same as `session` | Aggregate dashboards | `deleteLearnerCascade` |
| `session` | `selectedProjectId` | `P01..P04 \| null` | Carries chosen project identity across `S04`–`S10` | Yes | `self-report` | Same as `session` | Active station & Aggregate dashboards | `deleteLearnerCascade` |
| `session` | `selfProgressJson` | `string` (JSON map) | Persists S09 calm self-checklist across reloads | Optional | `self-report` | Same as `session` | Student (`S09`) & Facilitator (`S10`) | `deleteLearnerCascade` |
| `session` | `isIllustrativeDemo`, `startedAtIso`, `updatedAtIso`, `expiresAtIso` | `boolean` / ISO-8601 | Flags demo data & enforces safe session expiry | Yes | `system` | Same as `session` | Station & `runRetentionSweeper` | `runRetentionSweeper` / `deleteLearnerCascade` |
| `student_project` | `id`, `sessionId`, `learnerId`, `projectId`, `confirmedAtIso` | `string` | Records explicit S04 project commitment | Yes | `self-report` | <= 90 days | Facilitator & Aggregate dashboards | `deleteLearnerCascade` |
| `project_asset` | `assetId`, `asset_id`, `project_id`, `format`, `width`, `height`, `created_in`, `saved`, `byte_size`, `created_at`, `sessionId`, `learnerId`, `projectId`, `pixelMatrixJson`, `exportedSizesJson`, `updatedAtIso` | `string` / `number` / `boolean` | Stores 16×16 re-editable grid and PNG export metadata for App Inventor `Screen1.Icon` | Yes (from S05) | `system` / `self-report` | <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Active student (`S05`–`S07`) & `exportLearnerData` | `deleteLearnerCascade` / `runRetentionSweeper` |
| `learning_evidence` | `evidenceId`, `sessionId`, `learnerId` | `string` | Links verified single-lesson evidence to session | Yes | `facilitator` / `self-report` | <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator (PIN-gated) | `deleteLearnerCascade` / `runRetentionSweeper` |
| `learning_evidence` | `sevenSkillsLevelsJson`, `skillStatusesJson` | `string` (JSON) | Stores 7 observable skills (`not_yet_seen` \| `seen_with_support` \| `seen_independently`) | Yes (at S10) | `facilitator` | Same as above | Facilitator & Aggregate Learning Dashboard | `deleteLearnerCascade` |
| `learning_evidence` | `projectRubricLevel` | `not_assessed \| level1 \| level2 \| level3` | Stage 3 project-specific demo outcome (never mastery) | Yes (at S10) | `facilitator` | Same as above | Facilitator & Aggregate Learning Dashboard | `deleteLearnerCascade` |
| `learning_evidence` | `assistanceLevel`, `helpRequestedCount`, `offlineFallbackUsed` | `enum` / `number` / `boolean` | Tracks design support needed and connectivity fallback usage | Yes | `facilitator` / `system` | Same as above | Facilitator & Aggregate Usability Dashboard | `deleteLearnerCascade` |
| `learning_evidence` | `explanationFormat` | `show_privately \| say_out_loud \| write_it \| with_facilitator \| skipped` | D004 chosen sharing mode | Optional | `self-report` | Same as above | Facilitator & Aggregate Student Voice Dashboard | `deleteLearnerCascade` |
| `learning_evidence` | `writtenExplanation`, `facilitatorNote` | `string` (local only) | Optional local student reflection / facilitator observation (explicitly excluded from analytics/sync) | Optional | `self-report` / `facilitator` | Local only; purged in <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Local Facilitator & Learner Export ONLY (**NEVER** `event` or `pending_sync`) | `deleteLearnerCascade` / `runRetentionSweeper` |
| `learning_evidence` | `verifiedByFacilitator`, `verifiedAtIso` | `boolean` / ISO-8601 | Distinguishes facilitator-verified check from student-skipped finish | Yes | `facilitator` / `system` | Same as above | Facilitator & Aggregate Learning Dashboard | `deleteLearnerCascade` |
| `feedback` | `feedbackId`, `sessionId`, `learnerId`, `responsesJson`, `skipped`, `createdAtIso` | `string` / `boolean` | Stores optional 5-item coded Likert feedback (`1 \| 2 \| 3`) or `skipped: true` | Optional | `self-report` | <= 90 days (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator & Aggregate Student Voice Dashboard | `deleteLearnerCascade` |

### 2C. Telemetry, Sync Queue & Governance Tables

| Table | Field Name | Type | Purpose | Required? | Source | Retention | Who Can Access | Deletion Path |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `event` | `event_id` | `string` (UUID v4) | Unique idempotency key preventing duplicate server ingestion | Yes | `system` | Raw reviewed within **90 days**, then deleted or aggregated (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator export & dashboards | `deleteLearnerCascade` / `runRetentionSweeper` |
| `event` | `event_name`, `session_id`, `learner_id`, `cohort_id`, `project_id`, `stage`, `timestamp`, `app_version`, `source`, `result`, `device_type` | strict coded schema | Strict privacy-checked telemetry (Zod `.strict()` blocks free text & PII) | Yes (`project_id`/`source`/`result`/`device_type` optional) | `facilitator` / `self-report` / `system` | <= 90 days raw (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator & `/api/events/ingest` | `deleteLearnerCascade` / `runRetentionSweeper` |
| `pending_sync` | `queueId`, `eventId`, `payloadJson`, `status`, `attemptCount`, `lastAttemptAtIso`, `nextRetryAtIso`, `syncedAtIso`, `expiresAtIso`, `lastError`, `createdAtIso` | structured queue fields | Guarantees zero data loss offline, exponential backoff retries, idempotent confirmation, and configurable failed-item expiry | Yes | `system` | Failed items expire at **14 days**; synced items cleared by `runRetentionSweeper` (`NEEDS ORGANISATIONAL APPROVAL`) | Sync Manager & Facilitator Diagnostics | `runRetentionSweeper` / `deleteLearnerCascade` |
| `facilitator_access_log` | `accessId`, `timestampIso`, `action`, `scope`, `outcome` | audit log fields | Records every facilitator dashboard unlock, export, sync, retention sweep, and learner deletion | Yes | `system` | Audited within **90 days** (`NEEDS ORGANISATIONAL APPROVAL`) | Facilitator / Admin audit view | Station retention purge |

---

## 3. Data-Collection Questions Matrix

| # | Evaluation Question | Data Required (Exact Coded Fields / Events) | Continuous Improvement It Informs |
| :--- | :--- | :--- | :--- |
| 1 | **Mission comprehension** | `mission_started`, `mission_completed`, `mission_skipped`, `feedback.responsesJson.understood_what_to_do` | Clarifies whether Grade 7 learners grasp the mission narrative and next steps (`S02` script & captions). |
| 2 | **Project balance** | `project_card_viewed`, `project_selected`, `project_selection_changed`, `student_project.projectId` (segmented by cohort/language) | Checks that `P01`–`P04` have balanced appeal without one card starving or confusing learners. |
| 3 | **Icon difficulty** | `icon_editor_opened`, `icon_save_started`, `icon_save_failed`, `icon_export_succeeded`, time in `S05`–`S06`, `navigation_reversed` (`S06->S05`) | Identifies grid/palette friction, starter sketch helpfulness, or local IndexedDB write failures. |
| 4 | **Where students get stuck** | `help_requested`, `facilitator_assistance_recorded`, `SESSION.INTERRUPTED`, `navigation_reversed`, median time per stage `S01`–`S10` | Pinpoints high-friction task cards or UI steps to redesign (never used to rank students). |
| 5 | **Intro length** | `mission_completed` vs `mission_skipped`, Beat durations (`VITE_INTRO_BEAT_DURATION_MS`), median time in `S02` | Tunes `D001` beat pacing so intro feels engaging rather than rushed or overly long. |
| 6 | **Handoff success** | `app_inventor_launch_started`, `app_inventor_launch_succeeded`, `app_inventor_launch_failed` (`offline`/`unreachable`), `offline_kit_downloaded` | Measures real school-site App Inventor reachability (`D005`) and readiness of the zero-CDN offline kit. |
| 7 | **Event learning** | `component_placed`, `event_configured`, `test_completed`, `error_corrected` (labelled `facilitator` or `self-report`), `projectRubricLevel`, `sevenSkillsLevelsJson` | Tests whether Card 2 (`when Button.Click do`) and Card 4 (Debug Challenge) enable concrete working builds. |
| 8 | **Confidence to continue** | `feedback.responsesJson` (`know_what_next`, `comfortable_sharing`, `needed_more_help`, `pace_worked`), `experience_feedback_skipped`, `explanationFormat` | Shapes closing prompts, bilingual copy clarity, and follow-on Grade 7 workshop readiness. |

---

## 4. Exact Dashboard Metric Formulas (`minN` Small-N Protected)

All dashboards compute **aggregates only** (no per-child ranking, no public labels, no weakness profiles) and allow segmentation strictly by `project`, `cohort`, `appVersion`, `language`, `deviceType`, and `sessionDate`.

1. **Project Selection Rate:** `sessionsWithSelectedProject / totalSessions`
2. **Icon Completion Rate:** `sessionsWithIconSavedOrExported / totalSessions`
3. **Handoff Success:** `sessionsWithLaunchSucceeded / sessionsWithLaunchStarted` (`null` if 0 launch starts)
4. **First-Action Rate:** `sessionsWithFirstBuildMilestone / sessionsReachingHandoffOrBuilding`
5. **Help-Request Rate:** `sessionsWithHelpRequested / totalSessions`
6. **Save Failure Rate:** `count(icon_save_failed) / count(icon_save_started)` (`null` if 0 save attempts)
7. **Task Completion Time:** Median elapsed minutes (`SESSION.STARTED` to `SESSION.COMPLETED`) across completed sessions
8. **Learning Outcome Rate:** `sessionsVerifiedAtLevel2Or3OrIndependentSkill / sessionsReachingS10OrCompleted`
