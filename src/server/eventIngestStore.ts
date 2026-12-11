import { z } from 'zod';

/**
 * SAME-APP IDEMPOTENT EVENT INGESTION STORE & VALIDATOR (Stage 10)
 *
 * Strictly validates pseudonymous coded telemetry without third-party SDKs.
 * Duplicate event_id values are deduplicated idempotently and NEVER create a second record.
 */

export const ServerEventTaxonomyEnum = z.enum([
  'IDENTITY.ROSTER_SELECTED',
  'IDENTITY.CONFIRMED',
  'IDENTITY.REJECTED_NOT_ME',
  'INTRODUCTION.STARTED',
  'INTRODUCTION.BEAT_VIEWED',
  'INTRODUCTION.COMPLETED',
  'INTRODUCTION.SKIPPED',
  'mission_started',
  'mission_completed',
  'mission_skipped',
  'PROJECT_SELECTION.VIEWED',
  'PROJECT_SELECTION.SELECTED',
  'PROJECT_SELECTION.CONFIRMED',
  'project_card_viewed',
  'project_selected',
  'project_selection_changed',
  'PIXEL_ICON_STUDIO.OPENED',
  'PIXEL_ICON_STUDIO.STARTER_USED',
  'PIXEL_ICON_STUDIO.EXPORTED',
  'icon_editor_opened',
  'icon_edit_started',
  'icon_previewed',
  'icon_save_started',
  'icon_save_succeeded',
  'icon_save_failed',
  'icon_export_succeeded',
  'APP_INVENTOR.HANDOFF_VIEWED',
  'APP_INVENTOR.OFFLINE_FALLBACK_OPENED',
  'APP_INVENTOR.BUILDING_STARTED',
  'app_inventor_launch_started',
  'app_inventor_launch_succeeded',
  'app_inventor_launch_failed',
  'lesson_progress_updated',
  'offline_kit_downloaded',
  'component_placed',
  'event_configured',
  'test_completed',
  'error_corrected',
  'facilitator_assistance_recorded',
  'help_requested',
  'student_explanation_recorded',
  'student_explanation_skipped',
  'experience_feedback_submitted',
  'experience_feedback_skipped',
  'navigation_reversed',
  'SUPPORT.GUIDE_OPENED',
  'SUPPORT.A11Y_PREF_CHANGED',
  'FEEDBACK.SUBMITTED',
  'FEEDBACK.SKIPPED',
  'SESSION.STARTED',
  'SESSION.INTERRUPTED',
  'SESSION.RESUMED',
  'SESSION.FACILITATOR_VERIFIED',
  'SESSION.COMPLETED',
  'SESSION.RESET',
]);

export const ServerEventResultEnum = z.enum([
  'ok',
  'skipped',
  'cancelled',
  'fallback',
  'offline',
  'unreachable',
  'validation_error',
  'save_error',
  'png_128',
  'png_512',
  'png_96',
  'beat_1',
  'beat_2',
  'beat_3',
  'independent',
  'prompted',
  'guided',
  'level_1',
  'level_2',
  'level_3',
  'show_privately',
  'say_out_loud',
  'write_it',
  'with_facilitator',
]);

export const ServerStrictEventSchema = z
  .object({
    event_id: z.string().uuid(),
    event_name: ServerEventTaxonomyEnum,
    session_id: z.string().trim().min(3).max(64).regex(/^[A-Za-z0-9_-]+$/),
    learner_id: z.string().trim().min(3).max(64).regex(/^LRN-[A-Za-z0-9_-]+$/),
    cohort_id: z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9_-]+$/),
    project_id: z.enum(['P01', 'P02', 'P03', 'P04']).optional(),
    stage: z.enum(['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10']),
    timestamp: z.string().datetime({ offset: true }),
    app_version: z.string().trim().min(1).max(32),
    source: z.enum(['facilitator', 'self-report', 'system']).optional(),
    result: ServerEventResultEnum.optional(),
    device_type: z.enum(['desktop', 'tablet', 'mobile']).optional(),
  })
  .strict();

export const IngestBatchRequestSchema = z
  .object({
    events: z.array(ServerStrictEventSchema).min(1).max(200),
  })
  .strict();

export type ServerValidatedEvent = z.infer<typeof ServerStrictEventSchema>;

export interface StoredIngestedEvent extends ServerValidatedEvent {
  ingestedAtIso: string;
}

export interface IngestBatchResult {
  ok: true;
  acceptedCount: number;
  duplicateCount: number;
  acceptedEventIds: string[];
  duplicateEventIds: string[];
  confirmedEventIds: string[];
  totalStoredCount: number;
}

export interface ServerRetentionSweepResult {
  purgedCount: number;
  remainingCount: number;
  cutoffIso: string;
  retentionDays: number;
  policyStatus: 'NEEDS ORGANISATIONAL APPROVAL';
}

export class EventIngestStore {
  private eventsById = new Map<string, StoredIngestedEvent>();
  private lastIngestedAtIso: string | null = null;

  ingestBatch(
    events: ReadonlyArray<ServerValidatedEvent>,
    nowIso: string = new Date().toISOString()
  ): IngestBatchResult {
    const acceptedEventIds: string[] = [];
    const duplicateEventIds: string[] = [];

    for (const ev of events) {
      if (this.eventsById.has(ev.event_id)) {
        duplicateEventIds.push(ev.event_id);
        continue;
      }
      this.eventsById.set(ev.event_id, {
        ...ev,
        ingestedAtIso: nowIso,
      });
      acceptedEventIds.push(ev.event_id);
    }

    if (acceptedEventIds.length > 0) {
      this.lastIngestedAtIso = nowIso;
    }

    return {
      ok: true,
      acceptedCount: acceptedEventIds.length,
      duplicateCount: duplicateEventIds.length,
      acceptedEventIds,
      duplicateEventIds,
      confirmedEventIds: [...acceptedEventIds, ...duplicateEventIds],
      totalStoredCount: this.eventsById.size,
    };
  }

  runRetentionSweep(options?: { nowIso?: string; retentionDays?: number }): ServerRetentionSweepResult {
    const nowIso = options?.nowIso ?? new Date().toISOString();
    const retentionDays = options?.retentionDays ?? 90;
    const nowMs = Date.parse(nowIso);
    const cutoffMs = (Number.isFinite(nowMs) ? nowMs : Date.now()) - retentionDays * 24 * 60 * 60 * 1000;
    const cutoffIso = new Date(cutoffMs).toISOString();

    let purgedCount = 0;
    for (const [id, ev] of this.eventsById.entries()) {
      const eventMs = Date.parse(ev.timestamp);
      if (Number.isFinite(eventMs) && eventMs < cutoffMs) {
        this.eventsById.delete(id);
        purgedCount += 1;
      }
    }

    return {
      purgedCount,
      remainingCount: this.eventsById.size,
      cutoffIso,
      retentionDays,
      policyStatus: 'NEEDS ORGANISATIONAL APPROVAL',
    };
  }

  getAggregateSummary(minNSessions: number = 5): {
    totalEvents: number;
    distinctSessions: number;
    suppressedSmallN: boolean;
    byEventName: Record<string, number>;
    lastIngestedAtIso: string | null;
  } {
    const sessionIds = new Set<string>();
    const byEventName: Record<string, number> = {};

    for (const ev of this.eventsById.values()) {
      sessionIds.add(ev.session_id);
      byEventName[ev.event_name] = (byEventName[ev.event_name] ?? 0) + 1;
    }

    const distinctSessions = sessionIds.size;
    const suppressedSmallN = distinctSessions > 0 && distinctSessions < minNSessions;

    return {
      totalEvents: this.eventsById.size,
      distinctSessions,
      suppressedSmallN,
      byEventName: suppressedSmallN ? {} : byEventName,
      lastIngestedAtIso: this.lastIngestedAtIso,
    };
  }

  getStoredEventsCount(): number {
    return this.eventsById.size;
  }

  clear(): void {
    this.eventsById.clear();
    this.lastIngestedAtIso = null;
  }
}
