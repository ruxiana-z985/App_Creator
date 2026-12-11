// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '../../../context/PreferencesContext';
import { SEVEN_OBSERVABLE_SKILLS } from '../../../data/projectKits';
import { logLessonEvent, validateStrictEventPayload } from '../../../storage/eventLogger';
import { DexieSessionStorage, GurshaSessionDatabase } from '../../../storage/sessionStore';
import { FacilitatorCheckStep } from '../FacilitatorCheckStep';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Stage 9: S10 Facilitator Check, D003 Milestones, D004 Optional Explanation & Coded Feedback', () => {
  it('enforces PIN gating: rejects wrong PIN, keeps rubric hidden, and unlocks 7 skills + project rubric on valid PIN', async () => {
    const verifyPin = vi.fn(async (pin: string) => pin === '7429');

    render(
      <PreferencesProvider>
        <FacilitatorCheckStep
          projectId="P01"
          selfProgress={{ picked_project: true, screen_designed: true }}
          onRecordAssistance={vi.fn()}
          onRecordHelpRequest={vi.fn()}
          onSaveExplanation={vi.fn()}
          onSaveFeedback={vi.fn()}
          onCompleteSession={vi.fn()}
          onBackToProgress={vi.fn()}
          pinGateOverride={{
            initiallyUnlocked: false,
            verifyPin,
          }}
        />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('facilitator-pause-tip')).toHaveTextContent(
      'Facilitator note: do not interpret every pause as confusion.'
    );
    expect(screen.getByTestId('help-design-opportunity-note')).toHaveTextContent(
      'Help requests signal design opportunities, not student or facilitator failure.'
    );
    expect(screen.queryByTestId('s10-facilitator-rubric-panel')).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId('s10-pin-input'), { target: { value: '0000' } });
    fireEvent.click(screen.getByTestId('s10-unlock-btn'));

    await waitFor(() => {
      expect(screen.getByText(/PIN Rejected/i)).toBeInTheDocument();
    });
    expect(screen.queryByTestId('s10-facilitator-rubric-panel')).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId('s10-pin-input'), { target: { value: '7429' } });
    fireEvent.click(screen.getByTestId('s10-unlock-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('s10-facilitator-rubric-panel')).toBeInTheDocument();
    });

    for (const skill of SEVEN_OBSERVABLE_SKILLS) {
      expect(screen.getByTestId(`${skill.id}-not_yet_seen`)).toBeInTheDocument();
      expect(screen.getByTestId(`${skill.id}-seen_with_support`)).toBeInTheDocument();
      expect(screen.getByTestId(`${skill.id}-seen_independently`)).toBeInTheDocument();
    }
    expect(screen.getByTestId('rubric-level1')).toBeInTheDocument();
    expect(screen.getByTestId('rubric-level2')).toBeInTheDocument();
    expect(screen.getByTestId('rubric-level3')).toBeInTheDocument();
    expect(screen.getByTestId('facilitator-note-input')).toBeInTheDocument();
  });

  it('supports D004 four equal explanation choices without media recording, coded feedback, assistance logging, and skip-everything completion', () => {
    const onSaveExplanation = vi.fn();
    const onSaveFeedback = vi.fn();
    const onRecordAssistance = vi.fn();
    const onRecordHelpRequest = vi.fn();
    const onCompleteSession = vi.fn();

    render(
      <PreferencesProvider>
        <FacilitatorCheckStep
          projectId="P03"
          selfProgress={{}}
          onRecordAssistance={onRecordAssistance}
          onRecordHelpRequest={onRecordHelpRequest}
          onSaveExplanation={onSaveExplanation}
          onSaveFeedback={onSaveFeedback}
          onCompleteSession={onCompleteSession}
          onBackToProgress={vi.fn()}
          pinGateOverride={{
            initiallyUnlocked: true,
            verifyPin: async () => true,
          }}
        />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('s10-explanation-section')).toHaveTextContent(
      'Nothing is recorded by camera or microphone.'
    );
    expect(screen.getByTestId('explain-option-show_privately')).toBeInTheDocument();
    expect(screen.getByTestId('explain-option-say_out_loud')).toBeInTheDocument();
    expect(screen.getByTestId('explain-option-write_it')).toBeInTheDocument();
    expect(screen.getByTestId('explain-option-with_facilitator')).toBeInTheDocument();
    expect(screen.getByTestId('skip-explanation-btn')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('explain-option-write_it'));
    fireEvent.change(screen.getByTestId('written-explanation-input'), {
      target: { value: 'My Chore Stars button adds 1 star.' },
    });
    fireEvent.click(screen.getByTestId('save-written-explanation-btn'));
    expect(onSaveExplanation).toHaveBeenCalledWith('write_it', 'My Chore Stars button adds 1 star.');

    fireEvent.click(screen.getByTestId('feedback-understood_what_to_do-3'));
    fireEvent.click(screen.getByTestId('feedback-pace_worked-2'));
    fireEvent.click(screen.getByTestId('submit-feedback-btn'));
    expect(onSaveFeedback).toHaveBeenCalledWith(false, {
      understood_what_to_do: 3,
      pace_worked: 2,
    });

    fireEvent.click(screen.getByTestId('record-help-request-btn'));
    expect(onRecordHelpRequest).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('assistance-btn-prompted'));
    expect(onRecordAssistance).toHaveBeenCalledWith('prompted');

    fireEvent.click(screen.getByTestId('skill_4-seen_independently'));
    fireEvent.click(screen.getByTestId('rubric-level2'));
    fireEvent.change(screen.getByTestId('facilitator-note-input'), {
      target: { value: 'Needed brief reminder on Label.Text.' },
    });

    fireEvent.click(screen.getByTestId('complete-lesson-btn'));
    expect(onCompleteSession).toHaveBeenCalledWith(
      expect.objectContaining({
        projectRubricLevel: 'level2',
        assistanceLevel: 'prompted',
        facilitatorNote: 'Needed brief reminder on Label.Text.',
        helpRequestedCount: 1,
        verifiedByFacilitator: true,
        sevenSkillsLevels: expect.objectContaining({
          skill_4: 'seen_independently',
        }),
      })
    );
  });

  it('allows completing the session even when explanation, feedback, and PIN check are all skipped', () => {
    const onSaveExplanation = vi.fn();
    const onSaveFeedback = vi.fn();
    const onCompleteSession = vi.fn();

    render(
      <PreferencesProvider>
        <FacilitatorCheckStep
          projectId="P04"
          selfProgress={{}}
          onRecordAssistance={vi.fn()}
          onRecordHelpRequest={vi.fn()}
          onSaveExplanation={onSaveExplanation}
          onSaveFeedback={onSaveFeedback}
          onCompleteSession={onCompleteSession}
          onBackToProgress={vi.fn()}
          pinGateOverride={{
            initiallyUnlocked: false,
            verifyPin: async () => false,
          }}
        />
      </PreferencesProvider>
    );

    fireEvent.click(screen.getByTestId('skip-explanation-btn'));
    expect(onSaveExplanation).toHaveBeenCalledWith('skipped', '');

    fireEvent.click(screen.getByTestId('skip-feedback-btn'));
    expect(onSaveFeedback).toHaveBeenCalledWith(true, {});

    fireEvent.click(screen.getByTestId('skip-all-complete-btn'));
    expect(onCompleteSession).toHaveBeenCalledWith(
      expect.objectContaining({
        verifiedByFacilitator: false,
        projectRubricLevel: 'not_assessed',
      })
    );
  });

  it('persists local learning_evidence and keeps free-text notes & explanations strictly out of StrictEventSchema events and pending_sync', async () => {
    const db = new GurshaSessionDatabase();
    const storage = new DexieSessionStorage(db);

    const secretFacilitatorNote = 'LOCAL_FACILITATOR_OBSERVATION_XYZ';
    const secretWrittenNote = 'LOCAL_STUDENT_WRITTEN_EXPLANATION_ABC';

    await storage.saveLearningEvidence({
      evidenceId: 'SES-ADDIS-DEMO-SEAT-01',
      sessionId: 'SES-ADDIS-DEMO-SEAT-01',
      learnerId: 'LRN-ADDIS-DEMO-SEAT-01',
      skillStatusesJson: JSON.stringify({ skill_4: 'seen_independently' }),
      sevenSkillsLevelsJson: JSON.stringify({ skill_4: 'seen_independently' }),
      projectRubricLevel: 'level2',
      assistanceLevel: 'prompted',
      offlineFallbackUsed: false,
      facilitatorNote: secretFacilitatorNote,
      helpRequestedCount: 1,
      explanationFormat: 'write_it',
      writtenExplanation: secretWrittenNote,
      verifiedByFacilitator: true,
      verifiedAtIso: '2026-12-11T10:30:00.000Z',
    });

    const reloadedEvidence = await storage.getLearningEvidence('SES-ADDIS-DEMO-SEAT-01');
    expect(reloadedEvidence?.projectRubricLevel).toBe('level2');
    expect(reloadedEvidence?.facilitatorNote).toBe(secretFacilitatorNote);
    expect(reloadedEvidence?.writtenExplanation).toBe(secretWrittenNote);

    const milestone = await logLessonEvent(
      {
        eventName: 'component_placed',
        sessionId: 'SES-ADDIS-DEMO-SEAT-01',
        learnerId: 'LRN-ADDIS-DEMO-SEAT-01',
        cohortId: 'ADDIS-DEMO',
        projectId: 'P02',
        stage: 'S09',
        source: 'self-report',
        result: 'ok',
      },
      storage
    );
    expect(milestone?.source).toBe('self-report');

    const facilitatorMilestone = await logLessonEvent(
      {
        eventName: 'event_configured',
        sessionId: 'SES-ADDIS-DEMO-SEAT-01',
        learnerId: 'LRN-ADDIS-DEMO-SEAT-01',
        cohortId: 'ADDIS-DEMO',
        projectId: 'P02',
        stage: 'S10',
        source: 'facilitator',
        result: 'prompted',
      },
      storage
    );
    expect(facilitatorMilestone?.source).toBe('facilitator');

    expect(() =>
      validateStrictEventPayload({
        event_id: '11111111-1111-4111-8111-111111111111',
        event_name: 'facilitator_assistance_recorded',
        session_id: 'SES-ADDIS-DEMO-SEAT-01',
        learner_id: 'LRN-ADDIS-DEMO-SEAT-01',
        cohort_id: 'ADDIS-DEMO',
        stage: 'S10',
        timestamp: '2026-12-11T10:30:00.000Z',
        app_version: '0.9.0-stage9',
        source: 'facilitator',
        facilitatorNote: secretFacilitatorNote,
      })
    ).toThrow();

    const events = await storage.listEvents('SES-ADDIS-DEMO-SEAT-01');
    const pending = await storage.listPendingSync();
    expect(JSON.stringify(events)).not.toContain(secretFacilitatorNote);
    expect(JSON.stringify(events)).not.toContain(secretWrittenNote);
    expect(JSON.stringify(pending)).not.toContain(secretFacilitatorNote);
    expect(JSON.stringify(pending)).not.toContain(secretWrittenNote);

    await db.delete();
  });
});
