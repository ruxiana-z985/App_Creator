import React from 'react';
import { Check } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';

export interface ProgressIndicatorProps {
  steps: string[];
  currentStepIndex: number; // 0-indexed
  onSelectStep?: (index: number) => void;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  steps,
  currentStepIndex,
  onSelectStep,
}) => {
  const { reducedMotion } = usePreferences();

  return (
    <nav aria-label="Lesson Progress" className="w-full overflow-x-auto pb-1">
      <ol className="flex items-center gap-2 min-w-max">
        {steps.map((label, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const canClick = Boolean(onSelectStep) && idx <= currentStepIndex;

          const baseStyle = [
            'inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] border text-sm font-semibold whitespace-nowrap shrink-0',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]',
            reducedMotion ? 'transition-none' : 'transition-colors duration-150',
          ].join(' ');

          const stateStyle = isCurrent
            ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
            : isCompleted
              ? 'bg-[#ECFDF5] text-[#065F46] border-[#047857]'
              : 'bg-white text-[#475569] border-[#CBD5E1]';

          const content = (
            <>
              <span
                className={[
                  'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono tabular-nums',
                  isCurrent
                    ? 'bg-white text-[#1E40AF]'
                    : isCompleted
                      ? 'bg-[#047857] text-white'
                      : 'bg-[#EEF2F6] text-[#334155]',
                ].join(' ')}
                aria-hidden="true"
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span>{label}</span>
            </>
          );

          return (
            <li key={label} className="flex items-center gap-2">
              {canClick && onSelectStep ? (
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`${baseStyle} ${stateStyle} cursor-pointer hover:opacity-95`}
                >
                  {content}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`${baseStyle} ${stateStyle}`}
                >
                  {content}
                </div>
              )}
              {idx < steps.length - 1 && (
                <span className="text-[#64748B] text-xs font-mono" aria-hidden="true">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
