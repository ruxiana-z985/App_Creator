import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { projectThemes, type ProjectId } from '../../design/tokens';
import type { Language } from '../../i18n/translations';
import { projectCatalog } from '../../i18n/translations';
import { usePreferences } from '../../context/PreferencesContext';
import { ProjectIllustration, ProjectMotifGlyph } from '../lesson/ProjectIllustration';
import { Button } from './Button';

export interface ProjectCardProps {
  projectId: ProjectId;
  selected?: boolean;
  disabled?: boolean;
  onSelect: (id: ProjectId) => void;
  actionLabel: string;
  selectedLabel?: string;
}

/**
 * Distinct, equal-weight project card for P01-P04.
 * Zero thick left stripes, zero pill sandwiches, and zero "featured/better" hierarchy.
 */
export const ProjectCard: React.FC<ProjectCardProps> = ({
  projectId,
  selected = false,
  disabled = false,
  onSelect,
  actionLabel,
  selectedLabel = 'Selected',
}) => {
  const { language, reducedMotion } = usePreferences();
  const theme = projectThemes[projectId];
  const item = projectCatalog[projectId];
  const lang: Language = language;

  return (
    <article
      className={[
        'flex flex-col justify-between rounded-[14px] bg-white p-6 border h-full',
        selected
          ? 'ring-2 ring-[#1D4ED8] border-[#1D4ED8]'
          : 'border-[#CBD5E1] hover:border-[#64748B]',
        disabled ? 'opacity-70' : '',
        reducedMotion ? 'transition-none' : 'transition-colors duration-200 ease-out',
      ].join(' ')}
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <span
            className="font-mono text-xs font-medium tracking-tight"
            style={{ color: theme.accentTextOnTint }}
          >
            {projectId} · {theme.motifName}
          </span>
          <ProjectMotifGlyph projectId={projectId} className="h-5 w-5 shrink-0" />
        </div>

        <ProjectIllustration projectId={projectId} />

        <h3 className="mt-4 text-xl font-bold text-[#0F172A]">
          {item.title[lang]}
        </h3>

        <p
          className={`mt-2 text-base text-[#334155] ${
            lang === 'am' ? 'leading-[1.8]' : 'leading-[1.6]'
          }`}
        >
          {item.summary[lang]}
        </p>

        <p className="mt-3 text-sm font-medium text-[#475569]">
          {item.buttonGoal[lang]}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-[#EEF2F6]">
        <Button
          variant={selected ? 'secondary' : 'primary'}
          customAccentHex={selected ? undefined : theme.accent}
          fullWidth
          disabled={disabled}
          aria-pressed={selected}
          onClick={() => onSelect(projectId)}
        >
          {selected ? (
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
              {selectedLabel}
            </span>
          ) : (
            actionLabel
          )}
        </Button>
      </div>
    </article>
  );
};
