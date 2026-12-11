import { z } from 'zod';
import {
  sessionStorage,
  type DeviceType,
  type EventRecord,
  type EventSource,
  type SessionStoragePort,
} from './sessionStore';
import type { ProjectId } from '../design/tokens';
import type { LessonStage } from '../state/sessionStateMachine';

export const APP_VERSION = '0.10.0-stage10';

export const EventTaxonomyEnum = z.enum([
  // IDENTITY
  'IDENTITY.ROSTER_SELECTED',
  'IDENTITY.CONFIRMED',
  'IDENTITY.REJECTED_NOT_ME',
  // INTRODUCTION (Stage 5 + Stage 6 exact event names)
  'INTRODUCTION.STARTED',
  'INTRODUCTION.BEAT_VIEWED',
  'INTRODUCTION.COMPLETED',
  'INTRODUCTION.SKIPPED',
  'mission_started',
  'mission_completed',
  'mission_skipped',
  // PROJECT_SELECTION (Stage 5 + Stage 6 exact event names)
  'PROJECT_SELECTION.VIEWED',
  'PROJECT_SELECTION.SELECTED',
  'PROJECT_SELECTION.CONFIRMED',
  'project_card_viewed',
  'project_selected',
  'project_selection_changed',
  // PIXEL_ICON_STUDIO (Stage 5 + Stage 7 exact event names; NEVER per pixel)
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
  // APP_INVENTOR (Stage 5 + Stage 8 exact event names)
  'APP_INVENTOR.HANDOFF_VIEWED',
  'APP_INVENTOR.OFFLINE_FALLBACK_OPENED',
  'APP_INVENTOR.BUILDING_STARTED',
  'app_inventor_launch_started',
  'app_inventor_launch_succeeded',
  'app_inventor_launch_failed',
  'lesson_progress_updated',
  'offline_kit_downloaded',
  // MILESTONES & FACILITATOR EVIDENCE (Stage 9 — D003; NEVER system-inferred)
  'component_placed',
  'event_configured',
  'test_completed',
  'error_corrected',
  'facilitator_assistance_recorded',
  'help_requested',
  // OPTIONAL EXPLANATION & EXPERIENCE FEEDBACK (Stage 9 — D004)
  'student_explanation_recorded',
  'student_explanation_skipped',
  'experience_feedback_submitted',
  'experience_feedback_skipped',
  // NAVIGATION & USABILITY (Stage 10)
  'navigation_reversed',
  // SUPPORT
  'SUPPORT.GUIDE_OPENED',
  'SUPPORT.A11Y_PREF_CHANGED',
  // FEEDBACK (legacy alias preserved)
  'FEEDBACK.SUBMITTED',
  'FEEDBACK.SKIPPED',
  // SESSION
  'SESSION.STARTED',
  'SESSION.INTERRUPTED',
  'SESSION.RESUMED',
  'SESSION.FACILITATOR_VERIFIED',
  'SESSION.COMPLETED',
  'SESSION.RESET',
]);

export type TaxonomyEventName = z.infer<typeof EventTaxonomyEnum>;

export const EventSourceEnum = z.enum(['facilitator', 'self-report', 'system']);

export const DeviceTypeEnum = z.enum(['desktop', 'tablet', 'mobile']);

export const EventResultEnum = z.enum([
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

export type EventResultCode = z.infer<typeof EventResultEnum>;

export const StrictEventSchema = z
  .object({
    event_id: z.string().uuid(),
    event_name: EventTaxonomyEnum,
    session_id: z.string().trim().min(3).max(64).regex(/^[A-Za-z0-9_-]+$/),
    learner_id: z.string().trim().min(3).max(64).regex(/^LRN-[A-Za-z0-9_-]+$/),
    cohort_id: z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9_-]+$/),
    project_id: z.enum(['P01', 'P02', 'P03', 'P04']).optional(),
    stage: z.enum(['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10']),
    timestamp: z.string().datetime({ offset: true }),
    app_version: z.string().trim().min(1).max(32),
    source: EventSourceEnum.optional(),
    result: EventResultEnum.optional(),
    device_type: DeviceTypeEnum.optional(),
  })
  .strict();

export function validateStrictEventPayload(raw: unknown): EventRecord {
  return StrictEventSchema.parse(raw);
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function detectCoarseDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export async function logLessonEvent(
  input: {
    eventName: TaxonomyEventName;
    sessionId: string;
    learnerId: string;
    cohortId: string;
    projectId?: ProjectId | null;
    stage: LessonStage;
    source?: EventSource;
    result?: EventResultCode;
    deviceType?: DeviceType;
  },
  storage: SessionStoragePort = sessionStorage
): Promise<EventRecord | null> {
  try {
    const candidate = {
      event_id: generateUuid(),
      event_name: input.eventName,
      session_id: input.sessionId,
      learner_id: input.learnerId,
      cohort_id: input.cohortId,
      ...(input.projectId ? { project_id: input.projectId } : {}),
      stage: input.stage,
      timestamp: new Date().toISOString(),
      app_version: APP_VERSION,
      ...(input.source ? { source: input.source } : {}),
      ...(input.result ? { result: input.result } : {}),
      ...(input.deviceType ? { device_type: input.deviceType } : {}),
    };
    const validated = validateStrictEventPayload(candidate);
    await storage.appendEvent(validated);
    return validated;
  } catch {
    return null;
  }
}
