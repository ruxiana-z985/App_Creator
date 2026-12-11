// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '../../../context/PreferencesContext';
import { projectCatalog } from '../../../i18n/translations';
import { AppInventorHandoffStep } from '../AppInventorHandoffStep';
import { AppInventorBuildKitStep } from '../AppInventorBuildKitStep';
import { LessonProgressStep } from '../LessonProgressStep';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Stage 8 Components: S07 Handoff, S08 From-Blank Kits & S09 Calm Progress', () => {
  it('S07 emits app_inventor_launch_failed and reveals offline fallback when unreachable', async () => {
    const onSaveIcon = vi.fn();
    const onLaunchStarted = vi.fn();
    const onLaunchSucceeded = vi.fn();
    const onLaunchFailed = vi.fn();
    const onDownloadOfflineKit = vi.fn();
    const onContinueOfflineKit = vi.fn();

    render(
      <PreferencesProvider>
        <AppInventorHandoffStep
          projectId="P01"
          grid={projectCatalog.P01.starterSketch}
          iconDownloadFilename="gursha-p01-icon-128.png"
          onSaveIconToComputer={onSaveIcon}
          onLaunchStarted={onLaunchStarted}
          onLaunchSucceeded={onLaunchSucceeded}
          onLaunchFailed={onLaunchFailed}
          onDownloadOfflineKit={onDownloadOfflineKit}
          onContinueOfflineKit={onContinueOfflineKit}
          onBackToPreview={vi.fn()}
          connectivityCheckFn={async () => ({
            reachable: false,
            online: false,
            checkedUrl: 'https://code.appinventor.mit.edu/',
            reason: 'navigator_offline',
          })}
        />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('predictable-icon-filename')).toHaveTextContent(
      'Downloads/gursha-p01-icon-128.png'
    );
    fireEvent.click(screen.getByTestId('save-icon-computer-btn'));
    expect(onSaveIcon).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('open-app-inventor-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('s07-offline-fallback-panel')).toBeInTheDocument();
    });

    expect(onLaunchStarted).toHaveBeenCalledTimes(1);
    expect(onLaunchFailed).toHaveBeenCalledWith('navigator_offline');
    expect(onLaunchSucceeded).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('s07-continue-offline-btn'));
    expect(onContinueOfflineKit).toHaveBeenCalledTimes(1);
  });

  it('S07 NEVER emits app_inventor_launch_succeeded just from clicking external link; requires observable confirmation', async () => {
    const onLaunchStarted = vi.fn();
    const onLaunchSucceeded = vi.fn();
    const onLaunchFailed = vi.fn();

    render(
      <PreferencesProvider>
        <AppInventorHandoffStep
          projectId="P03"
          grid={projectCatalog.P03.starterSketch}
          iconDownloadFilename="gursha-p03-icon-128.png"
          onSaveIconToComputer={vi.fn()}
          onLaunchStarted={onLaunchStarted}
          onLaunchSucceeded={onLaunchSucceeded}
          onLaunchFailed={onLaunchFailed}
          onDownloadOfflineKit={vi.fn()}
          onContinueOfflineKit={vi.fn()}
          onBackToPreview={vi.fn()}
          connectivityCheckFn={async () => ({
            reachable: true,
            online: true,
            checkedUrl: 'https://code.appinventor.mit.edu/',
            reason: 'ok',
          })}
        />
      </PreferencesProvider>
    );

    fireEvent.click(screen.getByTestId('open-app-inventor-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('s07-launch-confirm-panel')).toBeInTheDocument();
    });

    // Clicking the external link must NOT assume launch succeeded
    const extLink = screen.getByTestId('external-ai-link');
    expect(extLink).toHaveAttribute('target', '_blank');
    fireEvent.click(extLink);
    expect(onLaunchSucceeded).not.toHaveBeenCalled();

    // Only explicit observable confirmation fires onLaunchSucceeded
    fireEvent.click(screen.getByTestId('confirm-launch-succeeded-btn'));
    expect(onLaunchSucceeded).toHaveBeenCalledTimes(1);
    expect(onLaunchFailed).not.toHaveBeenCalled();
  });

  it('S08 displays UNVERIFIED .aia notice, from-blank component table, debug challenge toggle, and facilitator key', () => {
    render(
      <PreferencesProvider>
        <AppInventorBuildKitStep
          projectId="P02"
          onDownloadOfflineKit={vi.fn()}
          onBackToHandoff={vi.fn()}
          onContinueToProgress={vi.fn()}
        />
      </PreferencesProvider>
    );

    expect(screen.getByTestId('s08-build-kit-section')).toHaveTextContent('UNVERIFIED');
    expect(screen.getByTestId('s08-build-kit-section')).toHaveTextContent('P02_Pocket_Money');
    expect(screen.getByTestId('s08-build-kit-section')).toHaveTextContent('ButtonAddMoney');

    expect(screen.queryByTestId('debug-hint-text')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-debug-hint-btn'));
    expect(screen.getByTestId('debug-hint-text')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('toggle-facilitator-key-btn'));
    expect(screen.getByTestId('s08-build-kit-section')).toHaveTextContent('Debug Answer Key:');
  });

  it('S09 toggles calm self-checklist items without scores, percentages, ranks, or timers', () => {
    const onToggle = vi.fn();
    render(
      <PreferencesProvider>
        <LessonProgressStep
          projectId="P04"
          checkedItems={{ picked_project: true }}
          onToggleItem={onToggle}
          onBackToKit={vi.fn()}
          onReadyForFacilitator={vi.fn()}
        />
      </PreferencesProvider>
    );

    const section = screen.getByTestId('s09-progress-section');
    expect(section).not.toHaveTextContent(/leaderboard|score|rank|%/i);
    expect(screen.getByTestId('s09-checkbox-picked_project')).toBeChecked();

    fireEvent.click(screen.getByTestId('s09-checkbox-icon_saved'));
    expect(onToggle).toHaveBeenCalledWith('icon_saved');
  });
});
