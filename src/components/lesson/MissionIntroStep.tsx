import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { getIntroBeatDurationsMs } from '../../config/introConfig';
import { usePreferences } from '../../context/PreferencesContext';
import { introBeats } from '../../i18n/translations';
import { Button } from '../ui/Button';
import { MuteToggle } from '../ui/Toggles';

export interface MissionIntroStepProps {
  beatDurationsOverrideMs?: [number, number, number];
  onMissionStarted?: () => void;
  onBeatViewed?: (beatNumber: 1 | 2 | 3) => void;
  onMissionCompleted: () => void;
  onMissionSkipped: (beatReached: number) => void;
}

const BeatVisual: React.FC<{ beatIndex: number }> = ({ beatIndex }) => {
  if (beatIndex === 0) {
    return (
      <div
        data-testid="beat-visual-1"
        className="flex items-center justify-center rounded-[10px] border border-[#CBD5E1] bg-white p-4 max-w-md"
        aria-hidden="true"
      >
        <svg viewBox="0 0 260 90" className="h-20 w-full max-w-[260px]" fill="none">
          <rect x="18" y="14" width="64" height="64" rx="12" fill="#EEF2F6" stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M96 45 H146" stroke="#1E40AF" strokeWidth="3" strokeLinecap="round" />
          <path d="M138 38 L148 45 L138 52" stroke="#1E40AF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="166" y="10" width="72" height="72" rx="14" fill="#0F172A" />
          <rect x="178" y="20" width="48" height="48" rx="10" fill="#EFF6FF" stroke="#1E40AF" strokeWidth="2" />
          <rect x="190" y="32" width="10" height="10" fill="#1E40AF" />
          <rect x="204" y="32" width="10" height="10" fill="#0F766E" />
          <rect x="190" y="46" width="24" height="10" fill="#B45309" />
        </svg>
      </div>
    );
  }
  if (beatIndex === 1) {
    return (
      <div
        data-testid="beat-visual-2"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl"
        aria-hidden="true"
      >
        {[
          { code: 'P01', label: 'Homework', bg: '#EEF2FF', fg: '#3730A3', bd: '#A5B4FC' },
          { code: 'P02', label: 'Pocket Money', bg: '#F0FDFA', fg: '#115E59', bd: '#5EEAD4' },
          { code: 'P03', label: 'Chore Stars', bg: '#F5F3FF', fg: '#5B21B6', bd: '#C4B5FD' },
          { code: 'P04', label: 'Market Total', bg: '#F0F9FF', fg: '#075985', bd: '#7DD3FC' },
        ].map((item) => (
          <div
            key={item.code}
            className="rounded-[10px] border px-3 py-2.5 text-center"
            style={{ backgroundColor: item.bg, borderColor: item.bd }}
          >
            <p className="font-mono text-xs font-bold" style={{ color: item.fg }}>
              {item.code}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#0F172A]">{item.label}</p>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div data-testid="beat-visual-3" className="grid grid-cols-3 gap-3 max-w-lg" aria-hidden="true">
      {['1. Pick App', '2. Paint Icon', '3. Button.Click'].map((label, idx) => (
        <div
          key={label}
          className={`rounded-[10px] border p-3 text-center text-sm font-semibold ${
            idx === 2
              ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
              : 'bg-white text-[#0F172A] border-[#CBD5E1]'
          }`}
        >
          {label}
        </div>
      ))}
    </div>
  );
};

export const MissionIntroStep: React.FC<MissionIntroStepProps> = ({
  beatDurationsOverrideMs,
  onMissionStarted,
  onBeatViewed,
  onMissionCompleted,
  onMissionSkipped,
}) => {
  const { language, reducedMotion, t } = usePreferences();
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [captionOnly, setCaptionOnly] = useState<boolean>(false);

  const startedFiredRef = useRef<boolean>(false);
  const durations = useMemo(
    () => beatDurationsOverrideMs ?? getIntroBeatDurationsMs(),
    [beatDurationsOverrideMs]
  );

  useEffect(() => {
    if (!startedFiredRef.current) {
      startedFiredRef.current = true;
      onMissionStarted?.();
    }
  }, [onMissionStarted]);

  useEffect(() => {
    if (reducedMotion || paused) return;
    if (beatIndex >= introBeats.length - 1) return;

    const timer = window.setTimeout(() => {
      const next = Math.min(introBeats.length - 1, beatIndex + 1);
      setBeatIndex(next);
      onBeatViewed?.((next + 1) as 1 | 2 | 3);
    }, durations[beatIndex] ?? 14_000);

    return () => window.clearTimeout(timer);
  }, [beatIndex, reducedMotion, paused, durations, onBeatViewed]);

  const handleGoToBeat = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(introBeats.length - 1, nextIndex));
    setPaused(true);
    setBeatIndex(clamped);
    onBeatViewed?.((clamped + 1) as 1 | 2 | 3);
  };

  return (
    <section
      data-testid="stage-mission-intro"
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.s02Title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {!reducedMotion && (
            <Button
              variant="secondary"
              aria-pressed={paused}
              data-testid="pause-intro-btn"
              onClick={() => setPaused((prev) => !prev)}
            >
              {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
              <span>{paused ? t.s02Resume : t.s02Pause}</span>
            </Button>
          )}
          <Button
            variant="ghost"
            aria-pressed={captionOnly}
            data-testid="caption-toggle-btn"
            onClick={() => setCaptionOnly((prev) => !prev)}
          >
            {t.s02CaptionOnly}
          </Button>
          <MuteToggle />
          <Button
            variant="secondary"
            data-testid="replay-intro-btn"
            onClick={() => {
              setBeatIndex(0);
              setPaused(false);
              onBeatViewed?.(1);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.s02Replay}</span>
          </Button>
          <Button
            variant="secondary"
            data-testid="skip-intro-btn"
            onClick={() => onMissionSkipped(beatIndex + 1)}
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            <span>{t.s02Skip}</span>
          </Button>
        </div>
      </div>

      {reducedMotion ? (
        <div className="space-y-5" data-testid="reduced-motion-beats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {introBeats.map((beat) => (
              <div
                key={beat.id}
                className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-2"
              >
                <p className="font-mono text-xs font-semibold text-[#1E40AF]">
                  Beat {beat.id} · {beat.question[language]}
                </p>
                <p className={`text-base text-[#0F172A] ${language === 'am' ? 'leading-[1.8]' : 'leading-[1.6]'}`}>
                  {beat.caption[language]}
                </p>
              </div>
            ))}
          </div>
          <Button variant="primary" data-testid="choose-app-btn" onClick={onMissionCompleted}>
            <span>{t.s02ChooseApp}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-[#1E40AF]" data-testid="beat-indicator">
              Beat {beatIndex + 1} / {introBeats.length} · {introBeats[beatIndex].question[language]}
            </span>
            <span className="font-mono text-xs text-[#475569] tabular-nums">
              {paused ? 'Paused' : `${Math.round((durations[beatIndex] ?? 14_000) / 1000)}s config`}
            </span>
          </div>

          {!captionOnly && <BeatVisual beatIndex={beatIndex} />}

          <p className={`text-xl font-semibold text-[#0F172A] ${language === 'am' ? 'leading-[1.8]' : 'leading-[1.5]'}`}>
            {introBeats[beatIndex].caption[language]}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="secondary"
              disabled={beatIndex === 0}
              data-testid="prev-beat-btn"
              onClick={() => handleGoToBeat(beatIndex - 1)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.s02Prev}</span>
            </Button>

            {beatIndex < introBeats.length - 1 ? (
              <Button
                variant="primary"
                data-testid="next-beat-btn"
                onClick={() => handleGoToBeat(beatIndex + 1)}
              >
                <span>{t.s02Next}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                variant="primary"
                data-testid="choose-app-btn"
                onClick={onMissionCompleted}
              >
                <span>{t.s02ChooseApp}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
