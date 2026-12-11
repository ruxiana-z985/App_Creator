export type SessionState =
  | 'session_started'
  | 'mission'
  | 'project_selection'
  | 'icon'
  | 'handoff'
  | 'building'
  | 'facilitator_check'
  | 'completed'
  | 'interrupted'
  | 'resumed';

export type ActiveLessonState = Exclude<SessionState, 'interrupted' | 'resumed'>;

export type LessonStage = 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09' | 'S10';

export interface SessionSnapshot {
  state: SessionState;
  previousState: SessionState | null;
}

const ALLOWED_TRANSITIONS: Record<SessionState, ReadonlyArray<SessionState>> = {
  session_started: ['mission', 'interrupted'],
  mission: ['project_selection', 'interrupted'],
  project_selection: ['mission', 'icon', 'interrupted'],
  icon: ['project_selection', 'handoff', 'interrupted'],
  handoff: ['icon', 'building', 'interrupted'],
  building: ['handoff', 'facilitator_check', 'interrupted'],
  facilitator_check: ['building', 'completed', 'interrupted'],
  completed: ['session_started'],
  interrupted: ['resumed'],
  resumed: [
    'session_started',
    'mission',
    'project_selection',
    'icon',
    'handoff',
    'building',
    'facilitator_check',
    'completed',
  ],
};

export function canTransition(from: SessionState, to: SessionState): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function transitionSessionState(
  snapshot: SessionSnapshot,
  nextState: ActiveLessonState
): SessionSnapshot {
  if (snapshot.state === nextState) {
    return snapshot;
  }
  if (!canTransition(snapshot.state, nextState)) {
    throw new Error(`Invalid session transition: ${snapshot.state} -> ${nextState}`);
  }
  return {
    state: nextState,
    previousState: snapshot.state,
  };
}

export function interruptSession(snapshot: SessionSnapshot): SessionSnapshot {
  if (snapshot.state === 'interrupted') {
    return snapshot;
  }
  if (snapshot.state === 'completed') {
    throw new Error('Cannot interrupt an already completed session.');
  }
  const resumeTarget =
    snapshot.state === 'resumed' ? (snapshot.previousState ?? 'session_started') : snapshot.state;
  return {
    state: 'interrupted',
    previousState: resumeTarget,
  };
}

export function resumeSession(snapshot: SessionSnapshot): SessionSnapshot {
  const target = snapshot.previousState ?? 'session_started';
  if (snapshot.state === 'interrupted') {
    return {
      state: target,
      previousState: 'resumed',
    };
  }
  if (snapshot.state === 'resumed') {
    return {
      state: target,
      previousState: null,
    };
  }
  return snapshot;
}

export function stateToStepIndex(state: SessionState, previousState: SessionState | null): number {
  const effective = state === 'interrupted' || state === 'resumed' ? (previousState ?? 'session_started') : state;
  switch (effective) {
    case 'session_started':
      return 0;
    case 'mission':
      return 1;
    case 'project_selection':
      return 2;
    case 'icon':
      return 4;
    case 'handoff':
      return 6;
    case 'building':
      return 7;
    case 'facilitator_check':
    case 'completed':
      return 8;
    default:
      return 0;
  }
}

export function stateToStage(state: SessionState, previousState: SessionState | null): LessonStage {
  const effective = state === 'interrupted' || state === 'resumed' ? (previousState ?? 'session_started') : state;
  switch (effective) {
    case 'session_started':
      return 'S01';
    case 'mission':
      return 'S02';
    case 'project_selection':
      return 'S03';
    case 'icon':
      return 'S05';
    case 'handoff':
      return 'S07';
    case 'building':
      return 'S08';
    case 'facilitator_check':
    case 'completed':
      return 'S10';
    default:
      return 'S01';
  }
}
