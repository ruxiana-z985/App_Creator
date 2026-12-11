// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider, usePreferences } from '../../../context/PreferencesContext';
import { MissionIntroStep } from '../MissionIntroStep';
import { ProjectSelectionStep } from '../ProjectSelectionStep';
import { ProjectConfirmationStep } from '../ProjectConfirmationStep';
import { ProjectIdentityBanner } from '../ProjectIllustration';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PreferencesProvider>{children}</PreferencesProvider>
);

const ReducedMotionActivator: React.FC = () => {
  const { reducedMotion, toggleReducedMotion } = usePreferences();
  return (
    <button type="button" onClick={toggleReducedMotion} data-testid="toggle-rm">
      {reducedMotion ? 'RM On' : 'RM Off'}
    </button>
  );
};

describe('Stage 6 Components (S02, S03, S04)', () => {
  it('S02 MissionIntroStep emits mission_started, supports Pause/Replay/Caption/Mute/Skip, and honors Reduced Motion', () => {
    const onStarted = vi.fn();
    const onCompleted = vi.fn();
    const onSkipped = vi.fn();

    render(
      <Wrapper>
        <ReducedMotionActivator />
        <MissionIntroStep
          beatDurationsOverrideMs={[5000, 5000, 5000]}
          onMissionStarted={onStarted}
          onMissionCompleted={onCompleted}
          onMissionSkipped={onSkipped}
        />
      </Wrapper>
    );

    expect(onStarted).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('beat-indicator')).toHaveTextContent('Beat 1 / 3');
    expect(screen.getByTestId('beat-visual-1')).toBeInTheDocument();

    // Pause -> Resume toggle
    fireEvent.click(screen.getByTestId('pause-intro-btn'));
    expect(screen.getByTestId('pause-intro-btn')).toHaveTextContent('Resume');

    // Caption-only toggle hides SVG visual while keeping text
    fireEvent.click(screen.getByTestId('caption-toggle-btn'));
    expect(screen.queryByTestId('beat-visual-1')).not.toBeInTheDocument();

    // Advance manually -> Beat 2 -> Replay returns to Beat 1
    fireEvent.click(screen.getByTestId('next-beat-btn'));
    expect(screen.getByTestId('beat-indicator')).toHaveTextContent('Beat 2 / 3');
    fireEvent.click(screen.getByTestId('replay-intro-btn'));
    expect(screen.getByTestId('beat-indicator')).toHaveTextContent('Beat 1 / 3');

    // Mute toggle present & interactive (default soundMuted=true -> false on click)
    const soundSwitch = screen.getByRole('switch', { name: /Sound/i });
    expect(soundSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(soundSwitch);
    expect(soundSwitch).toHaveAttribute('aria-checked', 'false');

    // Skip emits mission_skipped cleanly
    fireEvent.click(screen.getByTestId('skip-intro-btn'));
    expect(onSkipped).toHaveBeenCalledWith(1);

    // Reduced motion renders all 3 beats statically and lets student complete
    fireEvent.click(screen.getByTestId('toggle-rm'));
    expect(screen.getByTestId('reduced-motion-beats')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('choose-app-btn'));
    expect(onCompleted).toHaveBeenCalledTimes(1);
  });

  it('S03 ProjectSelectionStep shows 4 equal cards with zero default pre-selection and emits project_card_viewed', () => {
    const onCardsViewed = vi.fn();
    const onSelectProject = vi.fn();

    render(
      <Wrapper>
        <ProjectSelectionStep
          selectedProjectId={null}
          onCardsViewed={onCardsViewed}
          onSelectProject={onSelectProject}
          onBackToMission={() => undefined}
        />
      </Wrapper>
    );

    expect(onCardsViewed).toHaveBeenCalledWith(['P01', 'P02', 'P03', 'P04']);
    const selectButtons = screen.getAllByRole('button', { name: /Select This App/i });
    expect(selectButtons).toHaveLength(4);
    for (const btn of selectButtons) {
      expect(btn).toHaveAttribute('aria-pressed', 'false');
    }

    fireEvent.click(selectButtons[2]); // P03
    expect(onSelectProject).toHaveBeenCalledWith('P03');
  });

  it('S04 ProjectConfirmationStep offers Yes, this one and unlimited Change my choice, and carries identity forward', () => {
    const onConfirm = vi.fn();
    const onChangeChoice = vi.fn();

    render(
      <Wrapper>
        <ProjectConfirmationStep
          projectId="P04"
          onConfirm={onConfirm}
          onChangeChoice={onChangeChoice}
        />
        <ProjectIdentityBanner projectId="P04" language="en" />
      </Wrapper>
    );

    expect(screen.getByTestId('open-icon-studio-btn')).toHaveTextContent('Yes, this one');
    expect(screen.getByTestId('change-choice-btn')).toHaveTextContent('Change my choice');
    expect(screen.getByTestId('project-identity-banner')).toHaveAttribute('data-project-id', 'P04');

    fireEvent.click(screen.getByTestId('change-choice-btn'));
    expect(onChangeChoice).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('open-icon-studio-btn'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
