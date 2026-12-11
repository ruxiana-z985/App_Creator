import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HandHelping,
  Info,
  Lock,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type { ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import {
  EXPERIENCE_FEEDBACK_ITEMS,
  PROJECT_KITS,
  S09_PROGRESS_ITEMS,
  SEVEN_OBSERVABLE_SKILLS,
} from '../../data/projectKits';
import {
  hasLocalFacilitatorPin,
  setLocalFacilitatorPin,
  verifyLocalFacilitatorPin,
} from '../../storage/identityStore';
import type {
  ExplanationFormat,
  ProjectRubricLevel,
  SkillLevelStatus,
} from '../../storage/sessionStore';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { ProjectIdentityBanner } from './ProjectIllustration';

export interface FacilitatorCheckPayload {
  sevenSkillsLevels: Record<string, SkillLevelStatus>;
  projectRubricLevel: ProjectRubricLevel;
  assistanceLevel: 'none' | 'prompted' | 'guided';
  facilitatorNote: string;
  helpRequestedCount: number;
  verifiedByFacilitator: boolean;
}

export interface FacilitatorCheckStepProps {
  projectId: ProjectId;
  selfProgress: Record<string, boolean>;
  initialSkillsLevels?: Record<string, SkillLevelStatus>;
  initialRubricLevel?: ProjectRubricLevel;
  initialAssistanceLevel?: 'none' | 'prompted' | 'guided';
  initialFacilitatorNote?: string;
  initialHelpCount?: number;
  initialExplanationFormat?: ExplanationFormat;
  initialWrittenExplanation?: string;
  initialFeedbackResponses?: Record<string, number>;
  initialFeedbackStatus?: 'pending' | 'submitted' | 'skipped';
  onRecordAssistance: (level: 'none' | 'prompted' | 'guided') => void;
  onRecordHelpRequest: () => void;
  onSaveExplanation: (format: ExplanationFormat, writtenNote: string) => void;
  onSaveFeedback: (skip: boolean, responses: Record<string, number>) => void;
  onCompleteSession: (payload: FacilitatorCheckPayload) => void;
  onBackToProgress: () => void;
  pinGateOverride?: {
    initiallyUnlocked?: boolean;
    verifyPin: (pin: string) => Promise<boolean>;
  };
}

export const FacilitatorCheckStep: React.FC<FacilitatorCheckStepProps> = ({
  projectId,
  selfProgress,
  initialSkillsLevels = {},
  initialRubricLevel = 'not_assessed',
  initialAssistanceLevel = 'none',
  initialFacilitatorNote = '',
  initialHelpCount = 0,
  initialExplanationFormat,
  initialWrittenExplanation = '',
  initialFeedbackResponses = {},
  initialFeedbackStatus = 'pending',
  onRecordAssistance,
  onRecordHelpRequest,
  onSaveExplanation,
  onSaveFeedback,
  onCompleteSession,
  onBackToProgress,
  pinGateOverride,
}) => {
  const { language, t } = usePreferences();
  const kit = PROJECT_KITS[projectId];

  // PIN gate state
  const [unlocked, setUnlocked] = useState<boolean>(
    Boolean(pinGateOverride?.initiallyUnlocked)
  );
  const [checkingAuth, setCheckingAuth] = useState<boolean>(!pinGateOverride);
  const [envPinConfigured, setEnvPinConfigured] = useState<boolean>(false);
  const [localPinExists, setLocalPinExists] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [setupPinInput, setSetupPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Facilitator rubric, 7 skills, assistance & local note
  const [skillsLevels, setSkillsLevels] = useState<Record<string, SkillLevelStatus>>(
    initialSkillsLevels
  );
  const [rubricLevel, setRubricLevel] = useState<ProjectRubricLevel>(initialRubricLevel);
  const [assistanceLevel, setAssistanceLevel] = useState<'none' | 'prompted' | 'guided'>(
    initialAssistanceLevel
  );
  const [facilitatorNote, setFacilitatorNote] = useState<string>(initialFacilitatorNote);
  const [helpCount, setHelpCount] = useState<number>(initialHelpCount);

  // D004 Optional Multi-Format Student Explanation
  const [explanationFormat, setExplanationFormat] = useState<ExplanationFormat | undefined>(
    initialExplanationFormat
  );
  const [writtenExplanation, setWrittenExplanation] = useState<string>(initialWrittenExplanation);
  const [explanationSavedStatus, setExplanationSavedStatus] = useState<string | null>(
    initialExplanationFormat ? initialExplanationFormat : null
  );

  // Optional 5-item Experience Feedback (coded values only)
  const [feedbackResponses, setFeedbackResponses] = useState<Record<string, number>>(
    initialFeedbackResponses
  );
  const [feedbackStatus, setFeedbackStatus] = useState<'pending' | 'submitted' | 'skipped'>(
    initialFeedbackStatus
  );

  useEffect(() => {
    if (pinGateOverride) return;
    let cancelled = false;
    const checkPinStatus = async () => {
      try {
        const localExists = await hasLocalFacilitatorPin();
        if (!cancelled) setLocalPinExists(localExists);
        const res = await fetch('/api/facilitator/status');
        if (res.ok) {
          const data = (await res.json()) as { envPinConfigured?: boolean };
          if (!cancelled) setEnvPinConfigured(Boolean(data.envPinConfigured));
        } else if (!cancelled) {
          setEnvPinConfigured(false);
        }
      } catch {
        if (!cancelled) setEnvPinConfigured(false);
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    };
    void checkPinStatus();
    return () => {
      cancelled = true;
    };
  }, [pinGateOverride]);

  const handleUnlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const trimmed = pinInput.trim();
    if (!trimmed) {
      setPinError(t.facilitatorWrongPin);
      return;
    }

    if (pinGateOverride) {
      const ok = await pinGateOverride.verifyPin(trimmed);
      if (ok) {
        setUnlocked(true);
        setPinInput('');
      } else {
        setPinError(t.facilitatorWrongPin);
      }
      return;
    }

    if (envPinConfigured) {
      try {
        const res = await fetch('/api/facilitator/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: trimmed }),
        });
        if (res.ok) {
          setUnlocked(true);
          setPinInput('');
          return;
        }
      } catch {
        // Offline fallback below
      }
    }

    if (localPinExists) {
      const ok = await verifyLocalFacilitatorPin(trimmed);
      if (ok) {
        setUnlocked(true);
        setPinInput('');
        return;
      }
    }

    setPinError(t.facilitatorWrongPin);
  };

  const handleCreateLocalPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = setupPinInput.trim();
    if (trimmed.length < 4) {
      setPinError('Station PIN must be at least 4 characters.');
      return;
    }
    await setLocalFacilitatorPin(trimmed);
    setLocalPinExists(true);
    setSetupPinInput('');
    setPinError(null);
    setUnlocked(true);
  };

  const handlePickExplanationFormat = (fmt: ExplanationFormat) => {
    setExplanationFormat(fmt);
    if (fmt !== 'write_it') {
      setExplanationSavedStatus(fmt);
      onSaveExplanation(fmt, '');
    } else {
      setExplanationSavedStatus(null);
    }
  };

  return (
    <section
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
      data-testid="s10-section"
    >
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.s10Title}</h1>
        <p className={`mt-2 text-base text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
          {t.s10Subtitle}
        </p>
      </div>

      {/* Read-only Student Self-Checked Progress from S09 */}
      <div
        className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-3"
        data-testid="s10-student-self-progress"
      >
        <h2 className="text-base font-bold text-[#0F172A]">Student Self-Checked Progress (S09)</h2>
        <ul className="space-y-1.5 text-sm text-[#334155]">
          {S09_PROGRESS_ITEMS.map((item) => {
            const ticked = Boolean(selfProgress[item.id]);
            return (
              <li key={item.id} className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#1E40AF]">
                  {ticked ? '[DONE]' : '[OPEN]'}
                </span>
                <span className={language === 'am' ? 'leading-[1.8]' : ''}>
                  {item.label[language]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 1. Optional Student Explanation (D004) */}
      <div
        className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-4"
        data-testid="s10-explanation-section"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0F172A]">{t.s10TellUsHeading}</h2>
            <p className={`text-sm text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s10TellUsSubtitle}
            </p>
            <p className="text-xs font-semibold text-[#475569]">{t.s10NoMediaRecordingNote}</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setExplanationFormat('skipped');
              setExplanationSavedStatus('skipped');
              onSaveExplanation('skipped', '');
            }}
            data-testid="skip-explanation-btn"
          >
            {t.s10ExplainSkip}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { id: 'show_privately', label: t.s10ExplainShowPrivately },
              { id: 'say_out_loud', label: t.s10ExplainSayAloud },
              { id: 'write_it', label: t.s10ExplainWriteIt },
              { id: 'with_facilitator', label: t.s10ExplainWithFacilitator },
            ] as const
          ).map((opt) => {
            const active = explanationFormat === opt.id;
            return (
              <Button
                key={opt.id}
                variant={active ? 'primary' : 'secondary'}
                fullWidth
                aria-pressed={active}
                data-testid={`explain-option-${opt.id}`}
                onClick={() => handlePickExplanationFormat(opt.id)}
              >
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{opt.label}</span>
              </Button>
            );
          })}
        </div>

        {explanationFormat === 'write_it' && (
          <div className="space-y-3 rounded-[10px] border border-[#CBD5E1] bg-white p-4">
            <label className="block text-sm font-semibold text-[#0F172A]">
              {t.s10WriteLocalLabel}
              <textarea
                rows={3}
                maxLength={320}
                value={writtenExplanation}
                onChange={(e) => setWrittenExplanation(e.target.value)}
                data-testid="written-explanation-input"
                placeholder="My button changes the screen when..."
                className="mt-2 w-full rounded-[10px] border border-[#64748B] bg-white p-3 text-sm text-[#0F172A]"
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  setExplanationSavedStatus('write_it');
                  onSaveExplanation('write_it', writtenExplanation);
                }}
                data-testid="save-written-explanation-btn"
              >
                Save Written Note Locally
              </Button>
            </div>
          </div>
        )}

        {explanationSavedStatus && (
          <p
            role="status"
            data-testid="explanation-status-text"
            className="text-xs font-semibold text-[#065F46]"
          >
            {explanationSavedStatus === 'skipped'
              ? 'Explanation skipped (no penalty).'
              : `Recorded locally as format: ${explanationSavedStatus}.`}
          </p>
        )}
      </div>

      {/* 2. Optional Experience Feedback (Coded items + Equal-Prominence Skip) */}
      <div
        className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-4"
        data-testid="s10-feedback-section"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">{t.s10FeedbackHeading}</h2>
            <p className={`text-xs text-[#475569] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s10FeedbackSubtitle}
            </p>
          </div>
          {feedbackStatus === 'pending' && (
            <Button
              variant="secondary"
              onClick={() => {
                setFeedbackStatus('skipped');
                onSaveFeedback(true, {});
              }}
              data-testid="skip-feedback-btn"
            >
              {t.s10FeedbackSkip}
            </Button>
          )}
        </div>

        {feedbackStatus === 'pending' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {EXPERIENCE_FEEDBACK_ITEMS.map((item) => {
                const val = feedbackResponses[item.id];
                return (
                  <div
                    key={item.id}
                    className="rounded-[10px] border border-[#CBD5E1] bg-white p-3.5 space-y-2"
                  >
                    <p
                      className={`text-sm font-semibold text-[#0F172A] ${
                        language === 'am' ? 'leading-[1.8]' : ''
                      }`}
                    >
                      {item.prompt[language]}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { score: 1, label: 'Not really' },
                          { score: 2, label: 'Partly' },
                          { score: 3, label: 'Yes' },
                        ] as const
                      ).map((opt) => (
                        <Button
                          key={opt.score}
                          variant={val === opt.score ? 'primary' : 'secondary'}
                          aria-pressed={val === opt.score}
                          data-testid={`feedback-${item.id}-${opt.score}`}
                          onClick={() =>
                            setFeedbackResponses((prev) => ({
                              ...prev,
                              [item.id]: opt.score,
                            }))
                          }
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  setFeedbackStatus('submitted');
                  onSaveFeedback(false, feedbackResponses);
                }}
                data-testid="submit-feedback-btn"
              >
                {t.s10FeedbackSave}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setFeedbackStatus('skipped');
                  onSaveFeedback(true, {});
                }}
              >
                {t.s10FeedbackSkip}
              </Button>
            </div>
          </div>
        ) : (
          <p
            role="status"
            data-testid="feedback-status-text"
            className="text-sm font-semibold text-[#065F46]"
          >
            Experience feedback {feedbackStatus}. Thank you!
          </p>
        )}
      </div>

      {/* 3. PIN-Gated Facilitator Check (7 Skills + Project Rubric + Pause Tip + Local Note) */}
      <div
        className="rounded-[12px] border border-[#1E40AF] bg-white p-5 space-y-5"
        data-testid="s10-facilitator-gate"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#0F172A]">
            {unlocked ? (
              <Unlock className="h-5 w-5 text-[#047857]" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
            )}
            <h2 className="text-lg font-bold">{t.s10PinGateHeading}</h2>
          </div>
          {unlocked && (
            <Button variant="ghost" onClick={() => setUnlocked(false)}>
              Lock Check
            </Button>
          )}
        </div>

        {/* Always-visible Calming Pause Tip & Help-Request Framing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            data-testid="facilitator-pause-tip"
            className="rounded-[10px] border border-[#1D4ED8] bg-[#EFF6FF] p-3.5 flex items-start gap-2.5 text-xs text-[#1E3A8A]"
          >
            <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className={`font-semibold ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s10PauseTip}
            </p>
          </div>
          <div
            data-testid="help-design-opportunity-note"
            className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 flex items-start gap-2.5 text-xs text-[#334155]"
          >
            <HandHelping className="h-4 w-4 shrink-0 mt-0.5 text-[#1E40AF]" aria-hidden="true" />
            <p className={`font-semibold ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s10HelpDesignOpportunity}
            </p>
          </div>
        </div>

        {!unlocked ? (
          <div className="max-w-md space-y-4">
            <p className={`text-sm text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s10PinGateHint}
            </p>
            {checkingAuth ? (
              <p className="text-sm text-[#475569]">Checking Facilitator PIN setup…</p>
            ) : pinGateOverride || envPinConfigured || localPinExists ? (
              <form onSubmit={handleUnlockPin} className="space-y-3">
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.facilitatorPinLabel}
                  <input
                    type="password"
                    autoComplete="off"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    data-testid="s10-pin-input"
                    className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base font-mono text-[#0F172A]"
                  />
                </label>
                {pinError && <ErrorMessage severity="error" title="PIN Rejected" message={pinError} />}
                <Button type="submit" variant="primary" data-testid="s10-unlock-btn">
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>{t.s10UnlockCheckBtn}</span>
                </Button>
              </form>
            ) : (
              <form onSubmit={handleCreateLocalPin} className="space-y-3">
                <div className="rounded-[10px] border border-[#B45309] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  No server or offline station PIN is configured yet. Create a 4+ character station PIN to unlock S10 offline.
                </div>
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.facilitatorSetupLocalPin}
                  <input
                    type="password"
                    autoComplete="off"
                    value={setupPinInput}
                    onChange={(e) => setSetupPinInput(e.target.value)}
                    data-testid="s10-setup-pin-input"
                    className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#64748B] bg-white px-3.5 text-base font-mono text-[#0F172A]"
                  />
                </label>
                {pinError && <ErrorMessage severity="error" title="PIN Setup" message={pinError} />}
                <Button type="submit" variant="primary" data-testid="s10-save-local-pin-btn">
                  <span>Save Station PIN & Unlock</span>
                </Button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-6" data-testid="s10-facilitator-rubric-panel">
            {/* Assistance Level & Help Request Actions */}
            <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-bold text-[#0F172A]">
                  Assistance Recorded ({helpCount} help request{helpCount === 1 ? '' : 's'} logged)
                </p>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setHelpCount((c) => c + 1);
                    onRecordHelpRequest();
                  }}
                  data-testid="record-help-request-btn"
                >
                  <HandHelping className="h-4 w-4" aria-hidden="true" />
                  <span>{t.s10RecordHelpBtn}</span>
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['none', 'prompted', 'guided'] as const).map((lvl) => (
                  <Button
                    key={lvl}
                    variant={assistanceLevel === lvl ? 'primary' : 'secondary'}
                    aria-pressed={assistanceLevel === lvl}
                    data-testid={`assistance-btn-${lvl}`}
                    onClick={() => {
                      setAssistanceLevel(lvl);
                      onRecordAssistance(lvl);
                    }}
                  >
                    {lvl === 'none'
                      ? 'Independent'
                      : lvl === 'prompted'
                        ? 'Seen with Light Prompt'
                        : 'Guided Step-by-Step'}
                  </Button>
                ))}
              </div>
            </div>

            {/* 7 Observable Skills Checklist (3 Levels) */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                Seven Observable Skills Checklist (D003)
              </h3>
              <div className="space-y-2.5">
                {SEVEN_OBSERVABLE_SKILLS.map((skill) => {
                  const currentStatus = skillsLevels[skill.id] ?? 'not_yet_seen';
                  return (
                    <div
                      key={skill.id}
                      className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-[#0F172A]">{skill.title[language]}</p>
                        {skill.milestoneEvent && (
                          <span className="font-mono text-[11px] text-[#1E40AF]">
                            Milestone: {skill.milestoneEvent} (source: facilitator)
                          </span>
                        )}
                      </div>
                      <p className={`text-xs text-[#475569] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
                        {skill.verifyPrompt[language]}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(
                          [
                            { id: 'not_yet_seen', label: t.s10SkillNotYet },
                            { id: 'seen_with_support', label: t.s10SkillSupport },
                            { id: 'seen_independently', label: t.s10SkillIndependent },
                          ] as const
                        ).map((lvl) => (
                          <Button
                            key={lvl.id}
                            variant={currentStatus === lvl.id ? 'primary' : 'secondary'}
                            aria-pressed={currentStatus === lvl.id}
                            data-testid={`${skill.id}-${lvl.id}`}
                            onClick={() =>
                              setSkillsLevels((prev) => ({
                                ...prev,
                                [skill.id]: lvl.id,
                              }))
                            }
                          >
                            {lvl.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Project-Specific Stage 3 Rubric (3 Levels) */}
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {t.s10RubricHeading} — {projectId}
                </h3>
                <p className="text-xs font-semibold text-[#92400E]">{t.s10NoMasteryClaimNote}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'level1', heading: 'Level 1 — Emerging', body: kit.facilitatorRubric.level1 },
                    { id: 'level2', heading: 'Level 2 — Developing', body: kit.facilitatorRubric.level2 },
                    {
                      id: 'level3',
                      heading: 'Level 3 — Complete Demo',
                      body: kit.facilitatorRubric.level3,
                    },
                  ] as const
                ).map((item) => {
                  const active = rubricLevel === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRubricLevel(item.id)}
                      aria-pressed={active}
                      data-testid={`rubric-${item.id}`}
                      className={`flex flex-col items-start gap-2 rounded-[10px] border p-4 text-left cursor-pointer min-h-[44px] ${
                        active
                          ? 'border-[#1E40AF] bg-[#EFF6FF] text-[#0F172A]'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                        {active && <CheckCircle2 className="h-4 w-4 text-[#1E40AF]" aria-hidden="true" />}
                        <span>{item.heading}</span>
                      </span>
                      <span className="text-xs">{item.body}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Local Facilitator Note with Privacy Warning */}
            <div className="rounded-[10px] border border-[#B45309] bg-[#FFFBEB] p-4 space-y-2">
              <div className="flex items-start gap-2 text-xs text-[#92400E]">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-semibold">{t.s10FacilitatorNoteWarning}</p>
              </div>
              <label className="block text-sm font-bold text-[#0F172A]">
                {t.s10FacilitatorNoteLabel}
                <textarea
                  rows={2}
                  maxLength={240}
                  value={facilitatorNote}
                  onChange={(e) => setFacilitatorNote(e.target.value)}
                  data-testid="facilitator-note-input"
                  placeholder="Optional observation about task clarity or pacing (no names)"
                  className="mt-1.5 w-full rounded-[10px] border border-[#64748B] bg-white p-3 text-sm text-[#0F172A]"
                />
              </label>
            </div>

            <Button
              variant="primary"
              onClick={() =>
                onCompleteSession({
                  sevenSkillsLevels: skillsLevels,
                  projectRubricLevel: rubricLevel,
                  assistanceLevel,
                  facilitatorNote,
                  helpRequestedCount: helpCount,
                  verifiedByFacilitator: true,
                })
              }
              data-testid="complete-lesson-btn"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t.s10CompleteLesson}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Footer: Back to S09 + Always-Available Skip & Complete Path */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EEF2F6]">
        <Button variant="secondary" onClick={onBackToProgress}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Lesson Progress (S09)</span>
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            onCompleteSession({
              sevenSkillsLevels: skillsLevels,
              projectRubricLevel: rubricLevel,
              assistanceLevel,
              facilitatorNote,
              helpRequestedCount: helpCount,
              verifiedByFacilitator: unlocked,
            })
          }
          data-testid="skip-all-complete-btn"
        >
          <span>{t.s10SkipAllComplete}</span>
        </Button>
      </div>
    </section>
  );
};
