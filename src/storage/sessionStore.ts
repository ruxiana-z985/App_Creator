import Dexie, { type Table } from 'dexie';
import { z } from 'zod';
import {
  addDaysIso,
  getRetentionPolicyConfig,
  type RetentionPolicyConfig,
} from '../config/retentionConfig';
import type { ProjectId } from '../design/tokens';
import type { Language } from '../i18n/translations';
import type { LessonStage, SessionState } from '../state/sessionStateMachine';
import {
  MAX_ASSET_BYTE_SIZE,
  utf8ByteLength,
  type PixelGrid,
} from '../models/pixelGridModel';
import { exportPixelGridPng, type ExportIconSizePx } from '../utils/pixelExport';

/**
 * PSEUDONYMOUS SESSION & 10-TABLE DEXIE INDEXEDDB STORE (D009 + Stage 10)
 *
 * Logical Tables:
 * 1. cohort
 * 2. learner (pseudonymous ONLY — zero real names)
 * 3. session
 * 4. student_project
 * 5. project_asset
 * 6. learning_evidence
 * 7. feedback (redundant summary duplicates removed in Stage 10 audit)
 * 8. event
 * 9. pending_sync
 * 10. facilitator_access_log (Stage 10 audit trail)
 *
 * HARD ISOLATION: Must NEVER import identityStore or GurshaIdentityVault.
 */

export const SessionEntrySchema = z.object({
  cohortId: z.string().trim().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/),
  seatToken: z.string().trim().min(2).max(24).regex(/^[A-Za-z0-9_-]+$/),
});

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export interface CohortRecord {
  cohortId: string;
  label: string;
  isIllustrativeDemo: boolean;
  createdAtIso: string;
}

export interface PseudonymousLearnerRecord {
  learnerId: string;
  cohortId: string;
  seatToken: string;
  createdAtIso: string;
}

export interface LearnerSessionRecord {
  sessionId: string;
  learnerId: string;
  cohortId: string;
  state: SessionState;
  previousState: SessionState | null;
  stage: LessonStage;
  language: Language;
  reducedMotion: boolean;
  deviceType?: DeviceType;
  appVersion?: string;
  selectedProjectId: ProjectId | null;
  selfProgressJson?: string;
  isIllustrativeDemo: boolean;
  startedAtIso: string;
  updatedAtIso: string;
  expiresAtIso?: string;
}

export interface StudentProjectRecord {
  id: string; // sessionId
  sessionId: string;
  learnerId: string;
  projectId: ProjectId;
  confirmedAtIso: string;
}

export interface ProjectAssetRecord {
  assetId: string; // Dexie primary key (matches sessionId)
  asset_id: string;
  project_id: ProjectId;
  format: 'image/png';
  width: number;
  height: number;
  created_in: 'pixel_icon_studio';
  saved: boolean;
  byte_size: number;
  created_at: string;

  // Session & re-editable grid links
  sessionId: string;
  learnerId: string;
  projectId: ProjectId;
  pixelMatrixJson: string;
  exportedSizesJson: string;
  updatedAtIso: string;
}

export const ProjectAssetContractSchema = z.object({
  asset_id: z.string().min(3).max(96),
  project_id: z.enum(['P01', 'P02', 'P03', 'P04']),
  format: z.literal('image/png'),
  width: z.number().int().positive().max(1024),
  height: z.number().int().positive().max(1024),
  created_in: z.literal('pixel_icon_studio'),
  saved: z.boolean(),
  byte_size: z.number().int().nonnegative().max(MAX_ASSET_BYTE_SIZE),
  created_at: z.string().datetime({ offset: true }),
  pixelMatrixJson: z.string().min(2),
});

export function buildProjectAssetRecord(input: {
  sessionId: string;
  learnerId: string;
  projectId: ProjectId;
  grid: PixelGrid;
  exportedSizes: ExportIconSizePx[];
  saved: boolean;
  targetSizePx?: ExportIconSizePx;
  existingCreatedAt?: string;
}): ProjectAssetRecord {
  const width = input.targetSizePx ?? 128;
  const pixelMatrixJson = JSON.stringify(input.grid);
  const { byteSize } = exportPixelGridPng(input.grid, width);
  const totalBytes = byteSize + utf8ByteLength(pixelMatrixJson);
  const nowIso = new Date().toISOString();
  const createdAt = input.existingCreatedAt ?? nowIso;

  const candidate: ProjectAssetRecord = {
    assetId: input.sessionId,
    asset_id: `AST-${input.sessionId}`,
    project_id: input.projectId,
    format: 'image/png',
    width,
    height: width,
    created_in: 'pixel_icon_studio',
    saved: input.saved,
    byte_size: totalBytes,
    created_at: createdAt,
    sessionId: input.sessionId,
    learnerId: input.learnerId,
    projectId: input.projectId,
    pixelMatrixJson,
    exportedSizesJson: JSON.stringify(input.exportedSizes),
    updatedAtIso: nowIso,
  };

  ProjectAssetContractSchema.parse(candidate);
  return candidate;
}

export type SkillLevelStatus = 'not_yet_seen' | 'seen_with_support' | 'seen_independently';
export type ProjectRubricLevel = 'not_assessed' | 'level1' | 'level2' | 'level3';
export type ExplanationFormat =
  | 'show_privately'
  | 'say_out_loud'
  | 'write_it'
  | 'with_facilitator'
  | 'skipped';

export interface LearningEvidenceRecord {
  evidenceId: string; // sessionId
  sessionId: string;
  learnerId: string;
  skillStatusesJson: string;
  sevenSkillsLevelsJson?: string;
  projectRubricLevel?: ProjectRubricLevel;
  assistanceLevel: 'none' | 'prompted' | 'guided';
  offlineFallbackUsed: boolean;
  facilitatorNote?: string; // Local only — NEVER sent in analytics events
  helpRequestedCount?: number;
  explanationFormat?: ExplanationFormat;
  writtenExplanation?: string; // Local only — NEVER sent in analytics events
  verifiedByFacilitator?: boolean;
  verifiedAtIso: string;
}

export interface FeedbackRecord {
  feedbackId: string;
  sessionId: string;
  learnerId: string;
  responsesJson?: string;
  skipped: boolean;
  createdAtIso: string;
}

export type EventSource = 'facilitator' | 'self-report' | 'system';

export interface EventRecord {
  event_id: string;
  event_name: string;
  session_id: string;
  learner_id: string;
  cohort_id: string;
  project_id?: ProjectId;
  stage: LessonStage;
  timestamp: string;
  app_version: string;
  source?: EventSource;
  result?: string;
  device_type?: DeviceType;
}

export type PendingSyncStatus = 'pending' | 'synced' | 'exported' | 'failed' | 'expired';

export interface PendingSyncRecord {
  queueId?: number;
  eventId: string;
  payloadJson: string;
  status: PendingSyncStatus;
  attemptCount: number;
  lastAttemptAtIso?: string;
  nextRetryAtIso?: string;
  syncedAtIso?: string;
  expiresAtIso: string;
  lastError?: string;
  createdAtIso: string;
}

export type FacilitatorAccessAction =
  | 'unlock_facilitator_dashboard'
  | 'view_funnel'
  | 'view_usability'
  | 'view_learning'
  | 'view_student_voice'
  | 'export_events'
  | 'export_learner_data'
  | 'delete_learner_data'
  | 'run_retention_sweeper'
  | 'sync_events';

export interface FacilitatorAccessLogRecord {
  accessId?: number;
  timestampIso: string;
  action: FacilitatorAccessAction;
  scope: string;
  outcome: 'ok' | 'denied';
}

export interface DeleteLearnerCascadeResult {
  learnerId: string;
  deletedSessions: number;
  deletedEvents: number;
  deletedPendingSync: number;
  deletedAssets: number;
  deletedEvidence: number;
  deletedFeedback: number;
}

export interface LearnerExportData {
  exportedAtIso: string;
  notice: string;
  learnerId: string;
  learner: PseudonymousLearnerRecord | null;
  sessions: LearnerSessionRecord[];
  studentProjects: StudentProjectRecord[];
  projectAssets: ProjectAssetRecord[];
  learningEvidence: LearningEvidenceRecord[];
  feedback: FeedbackRecord[];
  events: EventRecord[];
}

export interface RetentionSweepResult {
  expiredPendingSyncCount: number;
  purgedPendingSyncCount: number;
  purgedRawEventsCount: number;
  purgedExpiredSessionsCount: number;
  rawCutoffIso: string;
  failedSyncCutoffIso: string;
  sessionCutoffIso: string;
  policyStatus: 'NEEDS ORGANISATIONAL APPROVAL';
}

export interface SessionStoragePort {
  upsertCohort(cohort: CohortRecord): Promise<void>;
  listCohorts(): Promise<CohortRecord[]>;
  upsertLearner(learner: PseudonymousLearnerRecord): Promise<void>;
  listLearners(): Promise<PseudonymousLearnerRecord[]>;
  saveSession(record: LearnerSessionRecord): Promise<void>;
  getSession(sessionId: string): Promise<LearnerSessionRecord | undefined>;
  listSessions(): Promise<LearnerSessionRecord[]>;
  deleteSession(sessionId: string): Promise<void>;
  saveStudentProject(project: StudentProjectRecord): Promise<void>;
  saveProjectAsset(asset: ProjectAssetRecord): Promise<void>;
  getProjectAsset(sessionId: string): Promise<ProjectAssetRecord | undefined>;
  saveLearningEvidence(evidence: LearningEvidenceRecord): Promise<void>;
  getLearningEvidence(sessionId: string): Promise<LearningEvidenceRecord | undefined>;
  listLearningEvidence(): Promise<LearningEvidenceRecord[]>;
  saveFeedback(feedback: FeedbackRecord): Promise<void>;
  getFeedback(sessionId: string): Promise<FeedbackRecord | undefined>;
  listFeedback(): Promise<FeedbackRecord[]>;
  appendEvent(event: EventRecord): Promise<void>;
  listEvents(sessionId?: string): Promise<EventRecord[]>;
  listPendingSync(): Promise<PendingSyncRecord[]>;
  listAllPendingSync(): Promise<PendingSyncRecord[]>;
  markSyncConfirmed(eventIds: string[], syncedAtIso?: string): Promise<number>;
  markSyncAttemptFailed(
    eventIds: string[],
    errorMessage: string,
    nextRetryAtIso: string,
    attemptIso: string,
    maxAttempts: number
  ): Promise<number>;
  markAllSyncExported(): Promise<void>;
  appendFacilitatorAccessLog(entry: Omit<FacilitatorAccessLogRecord, 'accessId'>): Promise<void>;
  listFacilitatorAccessLogs(): Promise<FacilitatorAccessLogRecord[]>;
  deleteLearnerCascade(learnerId: string): Promise<DeleteLearnerCascadeResult>;
  exportLearnerData(learnerId: string): Promise<LearnerExportData>;
  runRetentionSweeper(options?: {
    nowIso?: string;
    rawRetentionDays?: number;
    failedSyncExpiryDays?: number;
    sessionExpiryDays?: number;
  }): Promise<RetentionSweepResult>;
}

export class GurshaSessionDatabase extends Dexie {
  cohort!: Table<CohortRecord, string>;
  learner!: Table<PseudonymousLearnerRecord, string>;
  session!: Table<LearnerSessionRecord, string>;
  student_project!: Table<StudentProjectRecord, string>;
  project_asset!: Table<ProjectAssetRecord, string>;
  learning_evidence!: Table<LearningEvidenceRecord, string>;
  feedback!: Table<FeedbackRecord, string>;
  event!: Table<EventRecord, string>;
  pending_sync!: Table<PendingSyncRecord, number>;
  facilitator_access_log!: Table<FacilitatorAccessLogRecord, number>;

  constructor() {
    super('GurshaSessionDB');
    this.version(1).stores({
      sessions: 'sessionId, learnerId, cohortId, updatedAtIso',
      eventsQueue: '++id, sessionId, learnerId, eventName, createdAtIso',
    });
    this.version(2).stores({
      cohort: 'cohortId, createdAtIso',
      learner: 'learnerId, cohortId',
      session: 'sessionId, learnerId, cohortId, state, updatedAtIso',
      student_project: 'id, sessionId, learnerId, projectId',
      project_asset: 'assetId, sessionId, learnerId, projectId',
      learning_evidence: 'evidenceId, sessionId, learnerId',
      feedback: 'feedbackId, sessionId, learnerId',
      event: 'event_id, event_name, session_id, learner_id, cohort_id, timestamp',
      pending_sync: '++queueId, eventId, status, createdAtIso',
    });
    this.version(3).stores({
      cohort: 'cohortId, createdAtIso',
      learner: 'learnerId, cohortId',
      session: 'sessionId, learnerId, cohortId, state, updatedAtIso, expiresAtIso',
      student_project: 'id, sessionId, learnerId, projectId',
      project_asset: 'assetId, sessionId, learnerId, projectId',
      learning_evidence: 'evidenceId, sessionId, learnerId',
      feedback: 'feedbackId, sessionId, learnerId',
      event: 'event_id, event_name, session_id, learner_id, cohort_id, timestamp',
      pending_sync: '++queueId, eventId, status, nextRetryAtIso, expiresAtIso, createdAtIso',
      facilitator_access_log: '++accessId, timestampIso, action, scope',
    });
  }
}

export class DexieSessionStorage implements SessionStoragePort {
  private db: GurshaSessionDatabase;
  private policy: RetentionPolicyConfig;

  constructor(
    db = new GurshaSessionDatabase(),
    policy: RetentionPolicyConfig = getRetentionPolicyConfig()
  ) {
    this.db = db;
    this.policy = policy;
  }

  async upsertCohort(cohort: CohortRecord): Promise<void> {
    await this.db.cohort.put(cohort);
  }

  async listCohorts(): Promise<CohortRecord[]> {
    return this.db.cohort.toArray();
  }

  async upsertLearner(learner: PseudonymousLearnerRecord): Promise<void> {
    await this.db.learner.put(learner);
  }

  async listLearners(): Promise<PseudonymousLearnerRecord[]> {
    return this.db.learner.toArray();
  }

  async saveSession(record: LearnerSessionRecord): Promise<void> {
    const withExpiry: LearnerSessionRecord = {
      ...record,
      expiresAtIso:
        record.expiresAtIso ?? addDaysIso(record.startedAtIso, this.policy.sessionExpiryDays),
    };
    await this.db.session.put(withExpiry);
  }

  async getSession(sessionId: string): Promise<LearnerSessionRecord | undefined> {
    return this.db.session.get(sessionId);
  }

  async listSessions(): Promise<LearnerSessionRecord[]> {
    return this.db.session.toArray();
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.db.transaction(
      'rw',
      [
        this.db.session,
        this.db.student_project,
        this.db.project_asset,
        this.db.learning_evidence,
        this.db.feedback,
      ],
      async () => {
        await this.db.session.delete(sessionId);
        await this.db.student_project.delete(sessionId);
        await this.db.project_asset.delete(sessionId);
        await this.db.learning_evidence.delete(sessionId);
        await this.db.feedback.where('sessionId').equals(sessionId).delete();
      }
    );
  }

  async saveStudentProject(project: StudentProjectRecord): Promise<void> {
    await this.db.student_project.put(project);
  }

  async saveProjectAsset(asset: ProjectAssetRecord): Promise<void> {
    ProjectAssetContractSchema.parse(asset);
    await this.db.project_asset.put(asset);
  }

  async getProjectAsset(sessionId: string): Promise<ProjectAssetRecord | undefined> {
    return this.db.project_asset.get(sessionId);
  }

  async saveLearningEvidence(evidence: LearningEvidenceRecord): Promise<void> {
    await this.db.learning_evidence.put(evidence);
  }

  async getLearningEvidence(sessionId: string): Promise<LearningEvidenceRecord | undefined> {
    return this.db.learning_evidence.get(sessionId);
  }

  async listLearningEvidence(): Promise<LearningEvidenceRecord[]> {
    return this.db.learning_evidence.toArray();
  }

  async saveFeedback(feedback: FeedbackRecord): Promise<void> {
    await this.db.feedback.put(feedback);
  }

  async getFeedback(sessionId: string): Promise<FeedbackRecord | undefined> {
    return this.db.feedback.get(`${sessionId}-fb`);
  }

  async listFeedback(): Promise<FeedbackRecord[]> {
    return this.db.feedback.toArray();
  }

  async appendEvent(event: EventRecord): Promise<void> {
    await this.db.transaction('rw', [this.db.event, this.db.pending_sync], async () => {
      const existing = await this.db.event.get(event.event_id);
      if (existing) {
        return; // Client-side idempotency guard on unique event_id
      }
      await this.db.event.put(event);
      await this.db.pending_sync.add({
        eventId: event.event_id,
        payloadJson: JSON.stringify(event),
        status: 'pending',
        attemptCount: 0,
        expiresAtIso: addDaysIso(event.timestamp, this.policy.failedSyncExpiryDays),
        createdAtIso: event.timestamp,
      });
    });
  }

  async listEvents(sessionId?: string): Promise<EventRecord[]> {
    if (sessionId) {
      return this.db.event.where('session_id').equals(sessionId).sortBy('timestamp');
    }
    return this.db.event.orderBy('timestamp').toArray();
  }

  async listPendingSync(): Promise<PendingSyncRecord[]> {
    return this.db.pending_sync
      .where('status')
      .anyOf(['pending', 'failed'])
      .toArray();
  }

  async listAllPendingSync(): Promise<PendingSyncRecord[]> {
    return this.db.pending_sync.toArray();
  }

  async markSyncConfirmed(eventIds: string[], syncedAtIso = new Date().toISOString()): Promise<number> {
    if (eventIds.length === 0) return 0;
    return this.db.pending_sync
      .where('eventId')
      .anyOf(eventIds)
      .modify({
        status: 'synced',
        syncedAtIso,
        lastError: undefined,
      });
  }

  async markSyncAttemptFailed(
    eventIds: string[],
    errorMessage: string,
    nextRetryAtIso: string,
    attemptIso: string,
    maxAttempts: number
  ): Promise<number> {
    if (eventIds.length === 0) return 0;
    const rows = await this.db.pending_sync.where('eventId').anyOf(eventIds).toArray();
    let updatedCount = 0;
    for (const row of rows) {
      if (row.queueId === undefined) continue;
      const nextAttempt = (row.attemptCount ?? 0) + 1;
      const nextStatus: PendingSyncStatus =
        nextAttempt >= maxAttempts || row.expiresAtIso <= attemptIso ? 'expired' : 'failed';
      await this.db.pending_sync.update(row.queueId, {
        attemptCount: nextAttempt,
        lastAttemptAtIso: attemptIso,
        nextRetryAtIso,
        status: nextStatus,
        lastError: errorMessage.slice(0, 160),
      });
      updatedCount += 1;
    }
    return updatedCount;
  }

  async markAllSyncExported(): Promise<void> {
    await this.db.pending_sync
      .where('status')
      .anyOf(['pending', 'failed'])
      .modify({ status: 'exported' });
  }

  async appendFacilitatorAccessLog(entry: Omit<FacilitatorAccessLogRecord, 'accessId'>): Promise<void> {
    await this.db.facilitator_access_log.add(entry);
  }

  async listFacilitatorAccessLogs(): Promise<FacilitatorAccessLogRecord[]> {
    const rows = await this.db.facilitator_access_log.orderBy('timestampIso').toArray();
    return rows.reverse();
  }

  async deleteLearnerCascade(learnerId: string): Promise<DeleteLearnerCascadeResult> {
    return this.db.transaction(
      'rw',
      [
        this.db.learner,
        this.db.session,
        this.db.student_project,
        this.db.project_asset,
        this.db.learning_evidence,
        this.db.feedback,
        this.db.event,
        this.db.pending_sync,
      ],
      async () => {
        const events = await this.db.event.where('learner_id').equals(learnerId).toArray();
        const eventIds = events.map((e) => e.event_id);

        const deletedPendingSync =
          eventIds.length > 0
            ? await this.db.pending_sync.where('eventId').anyOf(eventIds).delete()
            : 0;
        const deletedEvents = await this.db.event.where('learner_id').equals(learnerId).delete();
        const deletedFeedback = await this.db.feedback.where('learnerId').equals(learnerId).delete();
        const deletedEvidence = await this.db.learning_evidence
          .where('learnerId')
          .equals(learnerId)
          .delete();
        const deletedAssets = await this.db.project_asset.where('learnerId').equals(learnerId).delete();
        await this.db.student_project.where('learnerId').equals(learnerId).delete();
        const deletedSessions = await this.db.session.where('learnerId').equals(learnerId).delete();
        await this.db.learner.delete(learnerId);

        return {
          learnerId,
          deletedSessions,
          deletedEvents,
          deletedPendingSync,
          deletedAssets,
          deletedEvidence,
          deletedFeedback,
        };
      }
    );
  }

  async exportLearnerData(learnerId: string): Promise<LearnerExportData> {
    const [
      learner,
      sessions,
      studentProjects,
      projectAssets,
      learningEvidence,
      feedback,
      events,
    ] = await Promise.all([
      this.db.learner.get(learnerId),
      this.db.session.where('learnerId').equals(learnerId).toArray(),
      this.db.student_project.where('learnerId').equals(learnerId).toArray(),
      this.db.project_asset.where('learnerId').equals(learnerId).toArray(),
      this.db.learning_evidence.where('learnerId').equals(learnerId).toArray(),
      this.db.feedback.where('learnerId').equals(learnerId).toArray(),
      this.db.event.where('learner_id').equals(learnerId).toArray(),
    ]);

    return {
      exportedAtIso: new Date().toISOString(),
      notice:
        'Pseudonymous learner export from GurshaSessionDB. Real-name roster mapping stays isolated in GurshaIdentityVault.',
      learnerId,
      learner: learner ?? null,
      sessions,
      studentProjects,
      projectAssets,
      learningEvidence,
      feedback,
      events,
    };
  }

  async runRetentionSweeper(options?: {
    nowIso?: string;
    rawRetentionDays?: number;
    failedSyncExpiryDays?: number;
    sessionExpiryDays?: number;
  }): Promise<RetentionSweepResult> {
    const nowIso = options?.nowIso ?? new Date().toISOString();
    const nowMs = Date.parse(nowIso);
    const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();

    const rawDays = options?.rawRetentionDays ?? this.policy.rawEventRetentionDays;
    const failedDays = options?.failedSyncExpiryDays ?? this.policy.failedSyncExpiryDays;
    const sessionDays = options?.sessionExpiryDays ?? this.policy.sessionExpiryDays;

    const rawCutoffIso = new Date(safeNowMs - rawDays * 24 * 60 * 60 * 1000).toISOString();
    const failedSyncCutoffIso = new Date(
      safeNowMs - failedDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const sessionCutoffIso = new Date(safeNowMs - sessionDays * 24 * 60 * 60 * 1000).toISOString();

    return this.db.transaction(
      'rw',
      [
        this.db.session,
        this.db.student_project,
        this.db.project_asset,
        this.db.learning_evidence,
        this.db.feedback,
        this.db.event,
        this.db.pending_sync,
      ],
      async () => {
        // 1. Expire failed or stale pending sync queue items past expiry window
        const allPending = await this.db.pending_sync.toArray();
        let expiredPendingSyncCount = 0;
        let purgedPendingSyncCount = 0;

        for (const item of allPending) {
          if (item.queueId === undefined) continue;
          const isOldSyncedOrExpired =
            (item.status === 'synced' || item.status === 'exported' || item.status === 'expired') &&
            item.createdAtIso < rawCutoffIso;
          if (isOldSyncedOrExpired) {
            await this.db.pending_sync.delete(item.queueId);
            purgedPendingSyncCount += 1;
            continue;
          }
          if (
            (item.status === 'pending' || item.status === 'failed') &&
            (item.expiresAtIso <= nowIso || item.createdAtIso < failedSyncCutoffIso)
          ) {
            await this.db.pending_sync.update(item.queueId, {
              status: 'expired',
              lastError: 'Expired under retention window',
            });
            expiredPendingSyncCount += 1;
          }
        }

        // 2. Purge raw events older than rawRetentionDays (default 90d — NEEDS ORGANISATIONAL APPROVAL)
        const purgedRawEventsCount = await this.db.event
          .where('timestamp')
          .below(rawCutoffIso)
          .delete();

        // 3. Safely clean up expired sessions & associated local artifacts without breaking active sessions
        const sessions = await this.db.session.toArray();
        let purgedExpiredSessionsCount = 0;
        for (const s of sessions) {
          const expiredByField = Boolean(s.expiresAtIso && s.expiresAtIso <= nowIso);
          const expiredByAge = s.updatedAtIso < sessionCutoffIso;
          if (expiredByField || expiredByAge) {
            await this.db.session.delete(s.sessionId);
            await this.db.student_project.delete(s.sessionId);
            await this.db.project_asset.delete(s.sessionId);
            await this.db.learning_evidence.delete(s.sessionId);
            await this.db.feedback.where('sessionId').equals(s.sessionId).delete();
            purgedExpiredSessionsCount += 1;
          }
        }

        return {
          expiredPendingSyncCount,
          purgedPendingSyncCount,
          purgedRawEventsCount,
          purgedExpiredSessionsCount,
          rawCutoffIso,
          failedSyncCutoffIso,
          sessionCutoffIso,
          policyStatus: 'NEEDS ORGANISATIONAL APPROVAL',
        };
      }
    );
  }
}

export const sessionStorage: SessionStoragePort = new DexieSessionStorage();

export function derivePseudonymousLearnerId(cohortId: string, seatToken: string): string {
  const cleanCohort = cohortId.trim().toUpperCase();
  const cleanSeat = seatToken.trim().toUpperCase();
  return `LRN-${cleanCohort}-${cleanSeat}`;
}

export function exportEventsToJson(events: EventRecord[]): string {
  return JSON.stringify(
    {
      exportedAtIso: new Date().toISOString(),
      notice: 'Pseudonymous Gursha Grade 7 event export — zero student PII',
      count: events.length,
      events,
    },
    null,
    2
  );
}

export function exportEventsToCsv(events: EventRecord[]): string {
  const header =
    'event_id,event_name,session_id,learner_id,cohort_id,project_id,stage,timestamp,app_version,source,result,device_type';
  const rows = events.map((e) =>
    [
      e.event_id,
      e.event_name,
      e.session_id,
      e.learner_id,
      e.cohort_id,
      e.project_id ?? '',
      e.stage,
      e.timestamp,
      e.app_version,
      e.source ?? '',
      e.result ?? '',
      e.device_type ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
