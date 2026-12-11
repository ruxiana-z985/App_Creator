import React, { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import { Button } from '../ui/Button';
import { ProjectCard } from '../ui/ProjectCard';

export interface ProjectSelectionStepProps {
  selectedProjectId: ProjectId | null;
  onCardsViewed?: (projectIds: ProjectId[]) => void;
  onSelectProject: (projectId: ProjectId) => void;
  onBackToMission: () => void;
}

const FROZEN_PROJECTS: ProjectId[] = ['P01', 'P02', 'P03', 'P04'];

export const ProjectSelectionStep: React.FC<ProjectSelectionStepProps> = ({
  selectedProjectId,
  onCardsViewed,
  onSelectProject,
  onBackToMission,
}) => {
  const { t } = usePreferences();
  const viewedFiredRef = useRef<boolean>(false);

  useEffect(() => {
    if (!viewedFiredRef.current) {
      viewedFiredRef.current = true;
      onCardsViewed?.(FROZEN_PROJECTS);
    }
  }, [onCardsViewed]);

  return (
    <section className="space-y-6" data-testid="stage-project-selection">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.s03Title}</h1>
          <p className="mt-1 text-base text-[#334155]">{t.s03Subtitle}</p>
        </div>
        <Button variant="secondary" onClick={onBackToMission} data-testid="back-to-intro-btn">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.s03BackIntro}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {FROZEN_PROJECTS.map((pid) => (
          <div key={pid} data-testid={`project-card-${pid}`} className="h-full">
            <ProjectCard
              projectId={pid}
              selected={selectedProjectId === pid}
              onSelect={onSelectProject}
              actionLabel={t.s03SelectButton}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
