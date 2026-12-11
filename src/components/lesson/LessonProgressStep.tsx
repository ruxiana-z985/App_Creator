import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import type { ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import { S09_PROGRESS_ITEMS } from '../../data/projectKits';
import { Button } from '../ui/Button';
import { ProjectIdentityBanner } from './ProjectIllustration';

export interface LessonProgressStepProps {
  projectId: ProjectId;
  checkedItems: Record<string, boolean>;
  onToggleItem: (itemId: string) => void;
  onBackToKit: () => void;
  onReadyForFacilitator: () => void;
}

/**
 * S09: Calm self-checked Lesson Progress screen.
 * Intentionally contains ZERO scores, ZERO percentages, ZERO rankings, and ZERO timers.
 */
export const LessonProgressStep: React.FC<LessonProgressStepProps> = ({
  projectId,
  checkedItems,
  onToggleItem,
  onBackToKit,
  onReadyForFacilitator,
}) => {
  const { language, t } = usePreferences();

  return (
    <section
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
      data-testid="s09-progress-section"
    >
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.s09Title}</h1>
        <p className={`mt-2 text-base text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
          {t.s09Subtitle}
        </p>
      </div>

      <div className="rounded-[12px] border border-[#1E40AF] bg-[#EFF6FF] p-4 flex items-start gap-3 text-sm text-[#1E3A8A]">
        <ClipboardCheck className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <p className={language === 'am' ? 'leading-[1.8]' : ''}>{t.s09FacilitatorVisibilityNote}</p>
      </div>

      <div className="space-y-3">
        {S09_PROGRESS_ITEMS.map((item) => {
          const checked = Boolean(checkedItems[item.id]);
          return (
            <label
              key={item.id}
              data-testid={`s09-label-${item.id}`}
              className={`flex items-center gap-3 rounded-[12px] border px-4 py-3.5 text-sm cursor-pointer min-h-[48px] ${
                checked
                  ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A]'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleItem(item.id)}
                data-testid={`s09-checkbox-${item.id}`}
                className="h-5 w-5 accent-[#047857] shrink-0"
              />
              <span className={`flex-1 font-medium ${language === 'am' ? 'leading-[1.8]' : ''}`}>
                {item.label[language]}
              </span>
              {checked && <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" aria-hidden="true" />}
            </label>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-[#EEF2F6]">
        <Button variant="secondary" onClick={onBackToKit} data-testid="s09-back-kit-btn">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.s09BackToKit}</span>
        </Button>
        <Button
          variant="primary"
          onClick={onReadyForFacilitator}
          data-testid="ready-facilitator-btn"
        >
          <span>{t.s09ReadyCheck}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
};
