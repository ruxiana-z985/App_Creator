import React from 'react';
import { BookOpenCheck, Coins, ShoppingBag, Star } from 'lucide-react';
import { projectThemes, type ProjectId } from '../../design/tokens';
import { projectCatalog, type Language } from '../../i18n/translations';

export const ProjectIllustration: React.FC<{ projectId: ProjectId }> = ({ projectId }) => {
  const theme = projectThemes[projectId];

  return (
    <div
      className="flex h-24 w-full items-center justify-center rounded-[10px] border px-4"
      style={{ backgroundColor: theme.tintBg, borderColor: theme.border }}
      aria-hidden="true"
    >
      {projectId === 'P01' && (
        <svg viewBox="0 0 180 72" className="h-20 w-full max-w-[180px]" fill="none">
          <rect x="20" y="8" width="140" height="56" rx="8" fill="#FFFFFF" stroke={theme.border} strokeWidth="2" />
          <rect x="20" y="8" width="18" height="56" rx="4" fill={theme.accent} />
          <line x1="50" y1="24" x2="112" y2="24" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <line x1="50" y1="38" x2="100" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="50" x2="94" y2="50" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="136" cy="36" r="13" fill="#ECFDF5" stroke="#047857" strokeWidth="2" />
          <path d="M130 36 L134.5 40.5 L143 31.5" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {projectId === 'P02' && (
        <svg viewBox="0 0 180 72" className="h-20 w-full max-w-[180px]" fill="none">
          <rect x="24" y="14" width="84" height="46" rx="8" fill="#FFFFFF" stroke={theme.border} strokeWidth="2" />
          <rect x="34" y="23" width="44" height="8" rx="3" fill={theme.tintBg} />
          <text x="36" y="48" fill={theme.accentTextOnTint} fontSize="13" fontWeight="700" fontFamily="monospace">
            +50 ETB
          </text>
          <circle cx="134" cy="37" r="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="134" cy="37" r="11" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <path d="M134 30 V44 M127 37 H141" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
      {projectId === 'P03' && (
        <svg viewBox="0 0 180 72" className="h-20 w-full max-w-[180px]" fill="none">
          <rect x="20" y="12" width="140" height="48" rx="8" fill="#FFFFFF" stroke={theme.border} strokeWidth="2" />
          <path
            d="M50 22 L54 30 L63 31 L56 37 L58 46 L50 41 L42 46 L44 37 L37 31 L46 30 Z"
            fill="#FDE68A"
            stroke="#B45309"
            strokeWidth="2"
          />
          <path
            d="M90 20 L95 29 L105 31 L98 38 L100 48 L90 43 L80 48 L82 38 L75 31 L85 29 Z"
            fill="#FDE68A"
            stroke={theme.accent}
            strokeWidth="2"
          />
          <path
            d="M130 22 L134 30 L143 31 L136 37 L138 46 L130 41 L122 46 L124 37 L117 31 L126 30 Z"
            fill={theme.tintBg}
            stroke={theme.border}
            strokeWidth="2"
          />
        </svg>
      )}
      {projectId === 'P04' && (
        <svg viewBox="0 0 180 72" className="h-20 w-full max-w-[180px]" fill="none">
          <rect x="24" y="12" width="76" height="48" rx="6" fill="#FFFFFF" stroke={theme.border} strokeWidth="2" />
          <line x1="34" y1="25" x2="72" y2="25" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="34" y1="36" x2="66" y2="36" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="48" x2="88" y2="48" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M114 26 H156 L151 52 H119 Z" fill="#FFFFFF" stroke={theme.accent} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M124 26 C124 16, 146 16, 146 26" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export const ProjectMotifGlyph: React.FC<{ projectId: ProjectId; className?: string }> = ({
  projectId,
  className = 'h-5 w-5',
}) => {
  const color = projectThemes[projectId].accentTextOnTint;
  switch (projectId) {
    case 'P01':
      return <BookOpenCheck className={className} style={{ color }} aria-hidden="true" />;
    case 'P02':
      return <Coins className={className} style={{ color }} aria-hidden="true" />;
    case 'P03':
      return <Star className={className} style={{ color }} aria-hidden="true" />;
    case 'P04':
      return <ShoppingBag className={className} style={{ color }} aria-hidden="true" />;
  }
};

/**
 * Carries the chosen project's colour accent, motif, and Button.Click goal
 * forward visibly into S05-S10 so the narrative stays tied to coding (D001).
 */
export const ProjectIdentityBanner: React.FC<{
  projectId: ProjectId;
  language: Language;
}> = ({ projectId, language }) => {
  const theme = projectThemes[projectId];
  const item = projectCatalog[projectId];

  return (
    <div
      data-testid="project-identity-banner"
      data-project-id={projectId}
      className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border px-4 py-3"
      style={{ backgroundColor: theme.tintBg, borderColor: theme.border }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border bg-white"
          style={{ borderColor: theme.border }}
        >
          <ProjectMotifGlyph projectId={projectId} />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold" style={{ color: theme.accentTextOnTint }}>
            {projectId} · {theme.motifName}
          </p>
          <p className="text-sm font-bold text-[#0F172A] truncate">{item.title[language]}</p>
        </div>
      </div>
      <p className="text-xs font-medium text-[#334155] max-w-md">{item.buttonGoal[language]}</p>
    </div>
  );
};
