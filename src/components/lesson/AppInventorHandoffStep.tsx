import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  WifiOff,
} from 'lucide-react';
import type { ProjectId } from '../../design/tokens';
import { usePreferences } from '../../context/PreferencesContext';
import type { PixelGrid } from '../../models/pixelGridModel';
import { exportPixelGridPng } from '../../utils/pixelExport';
import {
  APP_INVENTOR_AI2_URL,
  APP_INVENTOR_CODE_URL,
  checkAppInventorConnectivity,
  type ConnectivityCheckResult,
} from '../../utils/connectivityCheck';
import { ICON_IMPORT_STEPS } from '../../data/projectKits';
import { Button } from '../ui/Button';
import { ErrorMessage } from '../ui/ErrorMessage';
import { ProjectIdentityBanner } from './ProjectIllustration';

export interface AppInventorHandoffStepProps {
  projectId: ProjectId;
  grid: PixelGrid;
  iconDownloadFilename: string;
  onSaveIconToComputer: () => void;
  iconSavedNotice?: boolean;
  onLaunchStarted: () => void;
  onLaunchSucceeded: () => void;
  onLaunchFailed: (reason: string) => void;
  onDownloadOfflineKit: () => void;
  onContinueOfflineKit: () => void;
  onBackToPreview: () => void;
  connectivityCheckFn?: () => Promise<ConnectivityCheckResult>;
}

type LaunchPhase = 'idle' | 'checking' | 'ready_to_confirm' | 'offline';

export const AppInventorHandoffStep: React.FC<AppInventorHandoffStepProps> = ({
  projectId,
  grid,
  iconDownloadFilename,
  onSaveIconToComputer,
  iconSavedNotice = false,
  onLaunchStarted,
  onLaunchSucceeded,
  onLaunchFailed,
  onDownloadOfflineKit,
  onContinueOfflineKit,
  onBackToPreview,
  connectivityCheckFn,
}) => {
  const { language, t } = usePreferences();
  const [launchPhase, setLaunchPhase] = useState<LaunchPhase>('idle');
  const [failureDetail, setFailureDetail] = useState<string | null>(null);

  const iconPreviewDataUrl = useMemo(() => exportPixelGridPng(grid, 128).dataUrl, [grid]);

  const handleOpenAppInventor = async () => {
    setLaunchPhase('checking');
    setFailureDetail(null);
    onLaunchStarted();

    const checker = connectivityCheckFn ?? (() => checkAppInventorConnectivity());
    const result = await checker();
    if (!result.reachable) {
      setLaunchPhase('offline');
      setFailureDetail(result.reason);
      onLaunchFailed(result.reason);
      return;
    }

    setLaunchPhase('ready_to_confirm');
  };

  return (
    <section
      className="rounded-[14px] border border-[#CBD5E1] bg-white p-6 sm:p-8 space-y-6"
      data-testid="s07-handoff-section"
    >
      <ProjectIdentityBanner projectId={projectId} language={language} />

      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t.s07Title}</h1>
        <p className={`mt-2 text-base text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
          {t.s07Subtitle}
        </p>
      </div>

      {/* Honest D005 Verification Notice */}
      <div className="rounded-[12px] border border-[#B45309] bg-[#FFFBEB] p-5 flex items-start gap-3 text-[#92400E]">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1 text-sm">
          <p className="font-bold">D005 Honest Connectivity & Verification Notice (UNVERIFIED)</p>
          <p className={language === 'am' ? 'leading-[1.8]' : ''}>
            MIT App Inventor runs online in a browser tab and requires internet access. Target school PC upload of
            Screen1.Icon and Companion testing remain <strong>UNVERIFIED</strong> until a human completes{' '}
            <code className="font-mono">08_TESTING/feasibility-test-protocol.md</code>.
          </p>
        </div>
      </div>

      {/* 1. Asset Handoff Card: Predictable One-Click Save */}
      <div className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[10px] border border-[#CBD5E1] bg-white p-2">
            <img
              src={iconPreviewDataUrl}
              alt={`${projectId} 128 by 128 app icon preview`}
              width={64}
              height={64}
              className="h-16 w-16 [image-rendering:pixelated]"
            />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-bold text-[#0F172A]">{t.s07SavedToDownloadsHint}</p>
            <p
              className="font-mono text-xs font-semibold text-[#1E40AF] break-all"
              data-testid="predictable-icon-filename"
            >
              Downloads/{iconDownloadFilename}
            </p>
            {iconSavedNotice && (
              <p
                role="status"
                data-testid="s07-icon-saved-status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Saved as {iconDownloadFilename}</span>
              </p>
            )}
          </div>
        </div>

        <Button
          variant="primary"
          onClick={onSaveIconToComputer}
          data-testid="save-icon-computer-btn"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{t.s07SaveIconComputer}</span>
        </Button>
      </div>

      {/* 2. Illustrated Numbered 3-Step Icon Import Guide */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F172A]">{t.s07IconGuideHeading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ICON_IMPORT_STEPS.map((step) => (
            <article
              key={step.stepNumber}
              className="rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#1E40AF]">
                    STEP {step.stepNumber}
                  </span>
                  {step.unverifiedTag && (
                    <span className="font-mono text-[11px] font-bold text-[#92400E]">
                      UNVERIFIED (D005)
                    </span>
                  )}
                </div>

                {/* Simple Offline Inline SVG Diagram */}
                <div
                  className="flex h-20 items-center justify-center rounded-[8px] border border-[#CBD5E1] bg-white p-2"
                  aria-hidden="true"
                >
                  {step.stepNumber === 1 && (
                    <svg viewBox="0 0 180 64" className="h-16 w-full max-w-[180px]" fill="none">
                      <rect x="8" y="6" width="164" height="52" rx="6" stroke="#64748B" strokeWidth="1.5" fill="#F8FAFC" />
                      <rect x="16" y="14" width="68" height="16" rx="4" fill="#1E40AF" />
                      <text x="23" y="25" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                        Start new
                      </text>
                      <rect x="16" y="36" width="144" height="14" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
                      <text x="22" y="46" fill="#0F172A" fontSize="8" fontFamily="monospace">
                        {projectId}_App
                      </text>
                    </svg>
                  )}
                  {step.stepNumber === 2 && (
                    <svg viewBox="0 0 180 64" className="h-16 w-full max-w-[180px]" fill="none">
                      <rect x="8" y="6" width="164" height="52" rx="6" stroke="#64748B" strokeWidth="1.5" fill="#F8FAFC" />
                      <text x="16" y="20" fill="#0F172A" fontSize="9" fontWeight="700" fontFamily="monospace">
                        Media
                      </text>
                      <rect x="16" y="26" width="84" height="20" rx="4" fill="#0F766E" />
                      <text x="22" y="39" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
                        Upload File...
                      </text>
                      <rect x="110" y="22" width="28" height="28" rx="4" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                      <text x="116" y="39" fill="#0F766E" fontSize="8" fontFamily="monospace">
                        PNG
                      </text>
                    </svg>
                  )}
                  {step.stepNumber === 3 && (
                    <svg viewBox="0 0 180 64" className="h-16 w-full max-w-[180px]" fill="none">
                      <rect x="8" y="6" width="164" height="52" rx="6" stroke="#64748B" strokeWidth="1.5" fill="#F8FAFC" />
                      <text x="16" y="20" fill="#0F172A" fontSize="8.5" fontWeight="700" fontFamily="monospace">
                        Screen1 &gt; Properties
                      </text>
                      <rect x="16" y="27" width="144" height="22" rx="4" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1.5" />
                      <text x="22" y="41" fill="#1E40AF" fontSize="8" fontFamily="monospace">
                        Icon: {iconDownloadFilename}
                      </text>
                    </svg>
                  )}
                </div>

                <h3 className="text-sm font-bold text-[#0F172A]">{step.title[language]}</h3>
                <p className={`text-xs text-[#334155] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
                  {step.detail[language]}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 3. Connectivity Pre-Check & Observable Launch Confirmation */}
      <div className="rounded-[12px] border border-[#CBD5E1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            onClick={() => {
              void handleOpenAppInventor();
            }}
            disabled={launchPhase === 'checking'}
            data-testid="open-app-inventor-btn"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>{launchPhase === 'checking' ? t.s07CheckingConnection : t.s07OpenAppInventor}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              setLaunchPhase('offline');
              setFailureDetail('manual_offline_choice');
              onLaunchFailed('manual_offline_choice');
            }}
            data-testid="use-offline-fallback-btn"
          >
            <WifiOff className="h-4 w-4" aria-hidden="true" />
            <span>{t.s07DownloadOfflineKit}</span>
          </Button>
        </div>

        {/* Reachable state: show external links + require explicit observable confirmation */}
        {launchPhase === 'ready_to_confirm' && (
          <div
            className="rounded-[12px] border border-[#1E40AF] bg-[#EFF6FF] p-5 space-y-4"
            data-testid="s07-launch-confirm-panel"
          >
            <p className={`text-sm font-semibold text-[#1E3A8A] ${language === 'am' ? 'leading-[1.8]' : ''}`}>
              {t.s07LaunchReadyNote}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={APP_INVENTOR_CODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="external-ai-link"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[10px] text-sm font-semibold bg-[#1E40AF] text-white hover:bg-[#1E3A8A]"
              >
                <span>Open code.appinventor.mit.edu (Anonymous Code Server)</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={APP_INVENTOR_AI2_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[10px] text-sm font-semibold border border-[#64748B] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <span>Or open ai2.appinventor.mit.edu (School Account)</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[#CBD5E1]">
              <Button
                variant="primary"
                onClick={onLaunchSucceeded}
                data-testid="confirm-launch-succeeded-btn"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.s07ConfirmOpened}</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setLaunchPhase('offline');
                  setFailureDetail('workspace_blocked');
                  onLaunchFailed('workspace_blocked');
                }}
                data-testid="confirm-launch-failed-btn"
              >
                <span>{t.s07ReportFailed}</span>
              </Button>
            </div>
          </div>
        )}

        {/* Offline / Blocked fallback panel */}
        {launchPhase === 'offline' && (
          <div className="space-y-4" data-testid="s07-offline-fallback-panel">
            <ErrorMessage
              severity="warning"
              title={t.s07OfflineUnreachableTitle}
              message={`${t.s07OfflineUnreachableBody}${failureDetail ? ` (${failureDetail})` : ''}`}
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                onClick={onDownloadOfflineKit}
                data-testid="s07-download-offline-kit-btn"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.s07DownloadOfflineKit}</span>
              </Button>
              <Button
                variant="primary"
                onClick={onContinueOfflineKit}
                data-testid="s07-continue-offline-btn"
              >
                <span>{t.s07ContinueOfflineKit}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Back Navigation */}
      <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-[#EEF2F6]">
        <Button variant="secondary" onClick={onBackToPreview}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.s06KeepEditing} / S06</span>
        </Button>
      </div>
    </section>
  );
};
