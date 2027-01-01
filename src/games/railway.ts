// src/games/railway.ts — §5.1 Game 01 Railway Adventure / Route Climb
// Continuous train motion along SVG path segments

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { matchAnswer, esc, norm } from '../types';
import { speak, playClip } from '../media/audio';
import { announce } from '../accessibility/a11y';

export const RAILWAY_MANIFEST: GameManifest = {
  id: 'railway',
  title: 'Railway Adventure',
  coverId: 'cover-railway',
  description: 'Help your train reach Centraal Station. Roll the die, listen to the challenge at each stop, confirm the answer. Correct answers keep you moving and may open shortcuts.',
  learningOutcomes: [
    'Follow directions and act on schedule changes',
    'Recognise station names and platform announcements',
    'Compare routes and explain travel choices',
  ],
  prerequisiteSkills: ['vocab-transport', 'numbers-time'],
  levelModes: ['Pre-A1', 'A1', 'A2', 'B1', 'B2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Roll the die.',
    'Listen to the challenge at your stop.',
    'Confirm the answer.',
    'Correct answers keep you moving and may open shortcuts.',
    'Reach the destination and answer the final travel task.',
  ],
  tutorialVariantId: 'tutorial-first-stop',
  variants: [],
  requiredAssets: ['prop-train-engine', 'prop-train-carriage', 'prop-station-building', 'prop-rail-signal', 'prop-ticket'],
  estimatedDuration: 300,
  resultsKind: 'win-loss',
  accessibilityMode: true,
};

// 30 stops arranged serpentine, 6 per row, unique 1–30 (§5.1)
export const RAILWAY_STOPS = [
  // Row 1: y=545, x=80→580 (left to right)
  { id: 1, x: 80, y: 545 }, { id: 2, x: 180, y: 545 }, { id: 3, x: 280, y: 545 },
  { id: 4, x: 380, y: 545 }, { id: 5, x: 480, y: 545 }, { id: 6, x: 580, y: 545 },
  // Row 2: y=445, x=580→80 (right to left)
  { id: 7, x: 580, y: 445 }, { id: 8, x: 480, y: 445 }, { id: 9, x: 380, y: 445 },
  { id: 10, x: 280, y: 445 }, { id: 11, x: 180, y: 445 }, { id: 12, x: 80, y: 445 },
  // Row 3: y=345, x=80→580
  { id: 13, x: 80, y: 345 }, { id: 14, x: 180, y: 345 }, { id: 15, x: 280, y: 345 },
  { id: 16, x: 380, y: 345 }, { id: 17, x: 480, y: 345 }, { id: 18, x: 580, y: 345 },
  // Row 4: y=245, x=580→80
  { id: 19, x: 580, y: 245 }, { id: 20, x: 480, y: 245 }, { id: 21, x: 380, y: 245 },
  { id: 22, x: 280, y: 245 }, { id: 23, x: 180, y: 245 }, { id: 24, x: 80, y: 245 },
  // Row 5: y=145, x=80→580
  { id: 25, x: 80, y: 145 }, { id: 26, x: 180, y: 145 }, { id: 27, x: 280, y: 145 },
  { id: 28, x: 380, y: 145 }, { id: 29, x: 480, y: 145 }, { id: 30, x: 580, y: 145 },
];

// Branch paths: shortcuts and retry branches (§5.1)
export const RAILWAY_BRANCHES = {
  // Shortcut 5→15 (green/gold)
  '5-15': { from: 5, to: 15, type: 'shortcut', label: 'Shortcut unlocked' },
  // Shortcut 16→24
  '16-24': { from: 16, to: 24, type: 'shortcut', label: 'Shortcut unlocked' },
  // Retry 20→10 (coral)
  '20-10': { from: 20, to: 10, type: 'retry', label: 'Practice route' },
  // Retry 28→22
  '28-22': { from: 28, to: 22, type: 'retry', label: 'Practice route' },
};

// Station questions per level (§5.1 question examples)
export const RAILWAY_QUESTIONS = {
  'Pre-A1': [
    { p: 'Select the train.', a: ['train', 'de trein'], hint: 'The train goes on tracks.' },
  ],
  'A1': [
    { p: 'What time does the train leave? Half drie.', a: ['half drie', '14:30', '2:30'], hint: 'Half drie = 2:30.' },
    { p: 'Which platform? Platform four.', a: ['spoor vier', 'platform 4'], hint: 'Spoor = track/platform.' },
  ],
  'A2': [
    { p: 'The train leaves from track five instead of track three.', a: ['spoor vijf', 'track five'], hint: 'Niet ... maar ... contrast.' },
  ],
  'B1': [
    { p: 'Explain why the train is delayed.', a: ['vertraging', 'dure'], hint: 'Explain the delay.' },
  ],
};

export function getStopPosition(stopId: number): { x: number; y: number } {
  const stop = RAILWAY_STOPS.find((s) => s.id === stopId);
  if (!stop) return { x: 0, y: 0 };
  return { x: stop.x, y: stop.y };
}

export function getBranch(from: number, to: number): any {
  const key = `${from}-${to}` as keyof typeof RAILWAY_BRANCHES;
  return RAILWAY_BRANCHES[key];
}

export function isShortcutOrigin(stopId: number): boolean {
  return Object.values(RAILWAY_BRANCHES).some((b) => b.from === stopId && b.type === 'shortcut');
}

export function isRetryOrigin(stopId: number): boolean {
  return Object.values(RAILWAY_BRANCHES).some((b) => b.from === stopId && b.type === 'retry');
}

export function evaluateAnswer(answer: string, level: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2'): { ok: boolean; msg: string } {
  const questions = RAILWAY_QUESTIONS[level as keyof typeof RAILWAY_QUESTIONS];
  if (!questions || questions.length === 0) {
    return { ok: true, msg: 'Correct.' };
  }
  const q = questions[0];
  const result = matchAnswer(answer, q.a);
  return {
    ok: result.ok,
    msg: result.ok ? 'Correct — keep moving.' : `Not quite. ${q.hint}`,
  };
}

export function createRailwayState(level: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' = 'A1', routeLength: 10 | 30 = 30): GameState {
  const state = createGameState('railway', RAILWAY_MANIFEST);
  state.phase = 'ready';
  state.positions = { train: 1 }; // Start at stop 1
  (state.boardSlots as any).level = level;
  (state.boardSlots as any).currentStop = 1;
  state.boardSlots.routeLength = routeLength;
  return state;
}

export function railwayFinish(state: GameState): number {
  return state.boardSlots.routeLength === 10 ? 10 : 30;
}

export function moveTrain(
  state: GameState,
  roll: number
): { newState: GameState; candidateStop: number; branch: any | null; overshoot: boolean } {
  const current = state.positions.train ?? 1;
  const finish = railwayFinish(state);
  const candidate = Math.min(finish, current + roll);
  const overshoot = current + roll > finish;

  const branch = Object.values(RAILWAY_BRANCHES).find((entry) =>
    entry.type === 'shortcut' && entry.from === candidate && entry.to <= finish) ?? null;
  let finalStop = candidate;

  if (branch && branch.type === 'shortcut' && branch.to <= finish) {
    finalStop = branch.to;
  }

  const newState: GameState = {
    ...state,
    phase: 'animating',
    animationIntent: `move-${current}-to-${finalStop}`,
    positions: { ...state.positions, train: finalStop },
  };

  return {
    newState,
    candidateStop: candidate,
    branch,
    overshoot,
  };
}

export function commitPosition(
  state: GameState,
  outcome: 'independent' | 'assisted' | 'miss'
): GameState {
  const current = state.positions.train ?? 1;

  if (outcome === 'miss') {
    // Miss — return to prior or configured retry branch (§5.1)
    const retryBranch = getBranch(current, current);
    // If on a retry origin, go to retry target
    const retryTarget = Object.values(RAILWAY_BRANCHES).find(
      (b) => b.from === current && b.type === 'retry'
    );
    const newPos = retryTarget ? retryTarget.to : Math.max(1, current - 1);

    return {
      ...state,
      phase: 'feedback',
      positions: { ...state.positions, train: newPos },
    };
  }

  // Correct — advance (shortcut already applied in moveTrain)
  return {
    ...state,
    phase: 'feedback',
  };
}

export function checkWin(state: GameState): boolean {
  return (state.positions.train ?? 0) >= railwayFinish(state);
}
