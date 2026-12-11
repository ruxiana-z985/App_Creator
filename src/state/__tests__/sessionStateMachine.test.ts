import { describe, expect, it } from 'vitest';
import {
  canTransition,
  interruptSession,
  resumeSession,
  stateToStage,
  stateToStepIndex,
  transitionSessionState,
  type SessionSnapshot,
} from '../sessionStateMachine';

describe('Session State Machine (Stage 5)', () => {
  it('follows the linear lesson progression from session_started to completed', () => {
    let snap: SessionSnapshot = { state: 'session_started', previousState: null };
    snap = transitionSessionState(snap, 'mission');
    expect(snap.state).toBe('mission');
    snap = transitionSessionState(snap, 'project_selection');
    expect(snap.state).toBe('project_selection');
    snap = transitionSessionState(snap, 'icon');
    expect(snap.state).toBe('icon');
    snap = transitionSessionState(snap, 'handoff');
    expect(snap.state).toBe('handoff');
    snap = transitionSessionState(snap, 'building');
    expect(snap.state).toBe('building');
    snap = transitionSessionState(snap, 'facilitator_check');
    expect(snap.state).toBe('facilitator_check');
    snap = transitionSessionState(snap, 'completed');
    expect(snap.state).toBe('completed');
    expect(stateToStage(snap.state, snap.previousState)).toBe('S10');
  });

  it('rejects illegal jumps like jumping straight from session_started to completed', () => {
    expect(canTransition('session_started', 'completed')).toBe(false);
    expect(() =>
      transitionSessionState({ state: 'session_started', previousState: null }, 'completed')
    ).toThrow(/Invalid session transition/);
  });

  it('handles interrupted -> resumed round-trip without losing the active stage', () => {
    const active = { state: 'icon' as const, previousState: 'project_selection' as const };
    const interrupted = interruptSession(active);
    expect(interrupted).toEqual({ state: 'interrupted', previousState: 'icon' });
    expect(stateToStage(interrupted.state, interrupted.previousState)).toBe('S05');
    expect(stateToStepIndex(interrupted.state, interrupted.previousState)).toBe(4);

    const resumed = resumeSession(interrupted);
    expect(resumed).toEqual({ state: 'icon', previousState: 'resumed' });
  });

  it('refuses to interrupt a completed session', () => {
    expect(() => interruptSession({ state: 'completed', previousState: 'facilitator_check' })).toThrow(
      /already completed/
    );
  });
});
