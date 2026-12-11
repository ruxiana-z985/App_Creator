import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { projectThemes, type ProjectId } from '../../design/tokens';
import { projectCatalog } from '../../i18n/translations';
import { usePreferences } from '../../context/PreferencesContext';
import { Button } from '../ui/Button';
import { ProjectIllustration, ProjectMotifGlyph } from './ProjectIllustration';

export interface ProjectConfirmationStepProps {
  projectId: ProjectId;
  onConfirm: () => void;
  onChangeChoice: () => void;
}

export const ProjectConfirmationStep: React.FC<ProjectConfirmationStepProps> = ({
  projectId,
  onConfirm,
  onChangeChoice,
}) => {
  const { language, t } = usePreferences();
  const item = projectCatalog[projectId];
  const theme = projectThemes[projectId];

  return (
    <section
      data-testid="stage-project-confirmation"
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-6 items-center">
        <div>
          <div className="flex items-center gap-2">
            <ProjectMotifGlyph projectId={projectId} className="h-5 w-5" />
            <span className="font-mono text-xs font-semibold" style={{ color: theme.accentTextOnTint }}>
              {projectId} · {theme.motifName}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
            {t.s04Title}: {item.title[language]}
          </h1>
          <p className={`mt-2 text-base text-[#334155] ${language === 'am' ? 'leading-[1.8]' : 'leading-[1.6]'}`}>
            {item.summary[language]}
          </p>
          <p className="mt-2 text-sm text-[#475569]">{t.s04Subtitle}</p>
        </div>

        <ProjectIllustration projectId={projectId} />
      </div>

      {/* What the student will build: Screen1 layout preview + Components + Button.Click goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0F172A]">{t.s04ComponentsHeading}</h2>
          <ul className="space-y-2 text-sm font-mono text-[#334155]">
            {item.componentsList.map((comp) => (
              <li key={comp} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#065F46] shrink-0" aria-hidden="true" />
                <span>{comp}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="rounded-[10px] border p-5 space-y-3"
          style={{ backgroundColor: theme.tintBg, borderColor: theme.border }}
        >
          <h2 className="text-base font-bold" style={{ color: theme.accentTextOnTint }}>
            {t.s04ScreenPreviewHeading}
          </h2>
          <div className="rounded-[10px] border border-[#CBD5E1] bg-white p-4 space-y-2.5">
            <p className="text-sm font-bold text-[#0F172A]">{item.title[language]}</p>
            <div className="h-7 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 flex items-center text-xs text-[#475569] font-mono">
              {item.componentsList[1] ?? 'TextBoxInput'}
            </div>
            <div
              className="rounded-[8px] px-3 py-2 text-center text-xs font-semibold text-white"
              style={{ backgroundColor: theme.accent }}
            >
              {t.s04ButtonGoalHeading}
            </div>
            <p className="text-xs text-[#334155]">{item.buttonGoal[language]}</p>
          </div>
          <p className="text-xs text-[#475569]">Icon direction: {theme.iconDirection}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button
          variant="primary"
          customAccentHex={theme.accent}
          onClick={onConfirm}
          data-testid="open-icon-studio-btn"
        >
          <span>{t.s04OpenStudio}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="secondary"
          onClick={onChangeChoice}
          data-testid="change-choice-btn"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.s04ChangeProject}</span>
        </Button>
      </div>
    </section>
  );
};
