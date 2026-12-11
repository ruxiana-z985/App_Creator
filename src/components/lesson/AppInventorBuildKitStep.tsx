import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bug,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Download,
  Layers,
  Puzzle,
} from 'lucide-react';
import type { ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import { PROJECT_KITS, getPredictableIconFilename } from '../../data/projectKits';
import { Button } from '../ui/Button';
import { ProjectIdentityBanner } from './ProjectIllustration';

export interface AppInventorBuildKitStepProps {
  projectId: ProjectId;
  onDownloadOfflineKit: () => void;
  onBackToHandoff: () => void;
  onContinueToProgress: () => void;
}

export const AppInventorBuildKitStep: React.FC<AppInventorBuildKitStepProps> = ({
  projectId,
  onDownloadOfflineKit,
  onBackToHandoff,
  onContinueToProgress,
}) => {
  const { language, t } = usePreferences();
  const kit = PROJECT_KITS[projectId];
  const predictableIcon = getPredictableIconFilename(projectId, 128);

  const [showDebugHint, setShowDebugHint] = useState<boolean>(false);
  const [showFacilitatorKey, setShowFacilitatorKey] = useState<boolean>(false);

  return (
    <section
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
      data-testid="s08-build-kit-section"
    >
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.s08BuildingTitle}</h1>
          <p className={`mt-2 text-base text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {t.s08BuildingSubtitle}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={onDownloadOfflineKit}
          data-testid="download-offline-kit-btn"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{t.s07DownloadOfflineKit}</span>
        </Button>
      </div>

      {/* Explicit Honest D005 Notice: From-Blank Kit because .aia is UNVERIFIED */}
      <div className="rounded-[12px] border border-[#B45309] bg-[#FFFBEB] p-4 flex items-start gap-3 text-sm text-[#92400E]">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className={`font-semibold ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {t.s08AiaUnverifiedNotice}
          </p>
          <p className="font-mono text-xs">
            Blank Project Name: <strong>{kit.blankProjectName}</strong> · Icon File:{' '}
            <strong>Downloads/{predictableIcon}</strong>
          </p>
        </div>
      </div>

      {/* Cards 1 & 2: Screen Design + Button.Click Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-4">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Layers className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
            <h2 className="text-lg font-bold">{t.s08Card1Title}</h2>
          </div>

          <ol className={`list-decimal pl-5 space-y-2 text-sm text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {kit.card1ScreenSteps[language].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <div className="overflow-x-auto rounded-[10px] border border-[#CBD5E1] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EEF2F6] text-[#0F172A]">
                <tr>
                  <th className="px-3 py-2 font-bold">Component</th>
                  <th className="px-3 py-2 font-bold">Type</th>
                  <th className="px-3 py-2 font-bold">Property</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-[#334155]">
                {kit.componentsTable.map((row) => (
                  <tr key={row.name}>
                    <td className="px-3 py-2 font-mono font-semibold text-[#0F172A]">{row.name}</td>
                    <td className="px-3 py-2">{row.type}</td>
                    <td className="px-3 py-2">{row.propertyNote[language]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-4">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Puzzle className="h-5 w-5 text-[#1E40AF]" aria-hidden="true" />
            <h2 className="text-lg font-bold">{t.s08Card2Title}</h2>
          </div>

          <ol className={`list-decimal pl-5 space-y-2 text-sm text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {kit.card2BlockSteps[language].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <pre className="overflow-x-auto rounded-[10px] border border-[#CBD5E1] bg-white p-4 font-mono text-xs text-[#0F172A] leading-relaxed">
            {kit.blocksPseudocode}
          </pre>
        </article>
      </div>

      {/* Cards 3 & 4: Test Scenarios + Deliberate Debug Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <CheckSquare className="h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h2 className="text-lg font-bold">{t.s08Card3Title}</h2>
          </div>
          <ul className={`list-disc pl-5 space-y-2 text-sm text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {kit.card3TestScenarios[language].map((scenario) => (
              <li key={scenario}>{scenario}</li>
            ))}
          </ul>
        </article>

        <article
          className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 space-y-3"
          data-testid="s08-debug-challenge-card"
        >
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Bug className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
            <h2 className="text-lg font-bold">{t.s08Card4Title}</h2>
          </div>
          <p className={`text-sm font-semibold text-[#92400E] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
            {kit.card4DebugChallenge.symptom[language]}
          </p>
          <Button
            variant="secondary"
            onClick={() => setShowDebugHint((prev) => !prev)}
            aria-expanded={showDebugHint}
            data-testid="toggle-debug-hint-btn"
          >
            <span>{t.s08ShowDebugHint}</span>
          </Button>
          {showDebugHint && (
            <p
              data-testid="debug-hint-text"
              className={`rounded-[10px] border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] ${
                language === 'am' ? 'leading-[1.8]' : ''
              }`}
            >
              {kit.card4DebugChallenge.hint[language]}
            </p>
          )}
        </article>
      </div>

      {/* Collapsible Facilitator Answer Key */}
      <div className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowFacilitatorKey((prev) => !prev)}
          aria-expanded={showFacilitatorKey}
          data-testid="toggle-facilitator-key-btn"
          className="flex w-full min-h-[44px] items-center justify-between gap-3 rounded-[8px] px-2 text-left text-sm font-bold text-[#0F172A] hover:bg-white cursor-pointer"
        >
          <span>{t.s08FacilitatorKeyHeading}</span>
          {showFacilitatorKey ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showFacilitatorKey && (
          <div className="rounded-[10px] border border-[#CBD5E1] bg-white p-4 space-y-2 text-sm text-[#334155]">
            <p className={language === 'am' ? 'leading-[1.8]' : ''}>
              <strong>Debug Answer Key:</strong> {kit.card4DebugChallenge.answerKey[language]}
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-[#475569]">
              <li>Level 1 (Emerging): {kit.facilitatorRubric.level1}</li>
              <li>Level 2 (Developing): {kit.facilitatorRubric.level2}</li>
              <li>Level 3 (Secure Demo): {kit.facilitatorRubric.level3}</li>
            </ul>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-[#EEF2F6]">
        <Button variant="secondary" onClick={onBackToHandoff}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Handoff (S07)</span>
        </Button>
        <Button
          variant="primary"
          onClick={onContinueToProgress}
          data-testid="continue-progress-btn"
        >
          <span>{t.s08ContinueProgress}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
};
