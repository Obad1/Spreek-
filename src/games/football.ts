// src/games/football.ts — Game 08 Football Manager data
// §5.8: motion/direction verbs, team commands, sports commentary, role communication

import { GameManifest, GameState, createGameState } from './engine';
import { norm } from '../types';

export interface FootballPlayer {
  id: string;
  team: 'learner' | 'bot';
  role: 'attacker' | 'midfielder' | 'defender' | 'goalkeeper';
  zone: number; // 0-23 (6x4 grid)
  hasBall: boolean;
}

export interface FootballGameState {
  players: FootballPlayer[];
  ballOwner: string | null;
  goalDirection: 'left' | 'right';
  objective: string;
  turn: number;
  maxTurns: number;
  score: number;
  instructions: FootballInstruction[];
  currentInstructionIndex: number;
}

export interface FootballInstruction {
  id: string;
  dutch: string;
  meaning: string;
  playerId: string;
  action: 'move' | 'pass' | 'shot' | 'stop';
  target: string; // zone number or teammate id
  accepted: string[];
  hint: string;
}

export const FOOTBALL_DIRECTIONS: Record<string, string> = {
  links: 'left',
  rechts: 'right',
  vooruit: 'forward',
  achteruit: 'back',
};

export const FOOTBALL_COMMANDS: Record<string, string[]> = {
  'loop naar links': ['loop naar links', 'ga links', 'links'],
  'loop naar rechts': ['loop naar rechts', 'ga rechts', 'rechts'],
  'speel terug': ['speel terug', 'terug', 'terugspeel'],
  'stop': ['stop', 'houd op'],
  'schiet': ['schiet', 'schiet op doel'],
};

export const FOOTBALL_INSTRUCTIONS: FootballInstruction[] = [
  {
    id: 'foot-01',
    dutch: 'Loop de bal naar links.',
    meaning: 'Move the ball to the left.',
    playerId: 'p1',
    action: 'move',
    target: 'left',
    accepted: ['links', 'naar links', 'loop naar links'],
    hint: 'Links = left.',
  },
  {
    id: 'foot-02',
    dutch: 'Speel de bal terug.',
    meaning: 'Play the ball back.',
    playerId: 'p1',
    action: 'pass',
    target: 'p2',
    accepted: ['terug', 'speel terug', 'terugspeel'],
    hint: 'Terug = back.',
  },
  {
    id: 'foot-03',
    dutch: 'Stop.',
    meaning: 'Stop.',
    playerId: 'p1',
    action: 'stop',
    target: 'none',
    accepted: ['stop', 'houd op'],
    hint: 'Stop = stop.',
  },
  {
    id: 'foot-04',
    dutch: 'Speel de bal naar rechts.',
    meaning: 'Play the ball to the right.',
    playerId: 'p1',
    action: 'pass',
    target: 'p3',
    accepted: ['rechts', 'naar rechts', 'speel naar rechts'],
    hint: 'Rechts = right.',
  },
  {
    id: 'foot-05',
    dutch: 'Schiet op doel.',
    meaning: 'Shoot on goal.',
    playerId: 'p1',
    action: 'shot',
    target: 'goal',
    accepted: ['schiet', 'schiet op doel', 'doel'],
    hint: 'Schiet = shoot.',
  },
];

export const FOOTBALL_MANIFEST: GameManifest = {
  id: 'football',
  title: 'Football Manager',
  coverId: 'cover-football',
  description: 'You are the coach. Listen to the Dutch instruction, choose a direction or pass to the correct teammate. Complete the objective, then explain your action.',
  learningOutcomes: ['Direction verbs', 'Pass and shot', 'Team communication', 'Sports commands'],
  prerequisiteSkills: ['vocab-sports', 'verbs-movement'],
  levelModes: ['A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Listen to the coach instruction.',
    'Watch which player has the ball.',
    'Choose the correct action (move left/right, pass back, stop, shoot).',
    'Confirm to execute.',
    'Complete the objective to finish the round.',
  ],
  tutorialVariantId: 'tutorial-first-play',
  variants: FOOTBALL_INSTRUCTIONS.map((i) => ({ id: i.id, level: 'A1' })),
  requiredAssets: ['char-coach', 'char-player', 'prop-football'],
  estimatedDuration: 240,
  resultsKind: 'practice',
  accessibilityMode: true,
};

export function createFootballState(): GameState {
  const players: FootballPlayer[] = [
    { id: 'p1', team: 'learner', role: 'attacker', zone: 6, hasBall: true },
    { id: 'p2', team: 'learner', role: 'midfielder', zone: 11, hasBall: false },
    { id: 'p3', team: 'learner', role: 'attacker', zone: 16, hasBall: false },
    { id: 'b1', team: 'bot', role: 'defender', zone: 7, hasBall: false },
    { id: 'b2', team: 'bot', role: 'defender', zone: 12, hasBall: false },
  ];

  const state = createGameState('football', FOOTBALL_MANIFEST);
  state.boardSlots = {
    players,
    ballOwner: 'p1',
    goalDirection: 'right',
    objective: 'Follow the coach instructions to move the ball.',
    turn: 1,
    maxTurns: 10,
    score: 0,
    instructions: FOOTBALL_INSTRUCTIONS,
    currentInstructionIndex: 0,
  } as any;
  state.phase = 'ready';
  return state;
}

export function getCurrentInstruction(state: GameState): FootballInstruction | null {
  const slots = state.boardSlots as any;
  const idx = slots.currentInstructionIndex;
  if (idx >= slots.instructions.length) return null;
  return slots.instructions[idx];
}

export function evaluateFootballAction(
  state: GameState,
  answer: string
): { ok: boolean; msg: string; hint?: string } {
  const slots = state.boardSlots as any;
  const instruction = getCurrentInstruction(state);
  if (!instruction) {
    return { ok: false, msg: 'No current instruction.' };
  }

  const n = norm(answer);
  const matched = instruction.accepted.some((a) => norm(a) === n);

  if (matched) {
    const owner = slots.ballOwner as string;
    const ownerPosition = slots.ballShift?.[owner] ?? 0;
    if (instruction.action === 'move') slots.ballShift = { ...slots.ballShift, [owner]: ownerPosition - 8 };
    if (instruction.action === 'pass') slots.ballOwner = instruction.target;
    if (instruction.action === 'shot') slots.ballOwner = 'goal';
    slots.currentInstructionIndex++;
    slots.score++;
    return {
      ok: true,
      msg: `Goed. ${instruction.meaning}.`,
    };
  }

  return {
    ok: false,
    msg: `De coach zei: ${instruction.dutch} (${instruction.meaning}).`,
    hint: instruction.hint,
  };
}
