// src/games/engine.ts — §5.0 Shared game engine contract
// Phase machine: idle → tutorial → ready → choosing/rolling → animating → awaitingAnswer → evaluating → feedback → nextTurn|results

export type GamePhase =
  | 'idle'
  | 'tutorial'
  | 'ready'
  | 'choosing'
  | 'rolling'
  | 'animating'
  | 'awaitingAnswer'
  | 'evaluating'
  | 'feedback'
  | 'nextTurn|results'
  | 'results';

export type GameActor = 'learner' | 'bot' | 'system';

export interface GameState {
  version: string;
  phase: GamePhase;
  turn: number;
  turnActor: GameActor;
  round: number;
  selected: string | null;
  boardSlots: Record<string, any>;
  positions: Record<string, number>;
  questionId: string | null;
  hints: string[];
  attempts: number;
  seed: number;
  rngCursor: number;
  animationIntent: string | null;
  motionToken: string | null;   // BUG-09: separate token for in-flight motion
  attemptId: string | null;     // BUG-09: idempotency key for current answer attempt
  result: 'win' | 'draw' | 'loss' | 'mission-completed' | 'practice' | null;
  savedAt: number;
}

export interface GameAttempt {
  attemptId: string;
  outcome: 'independent' | 'assisted' | 'miss';
  score: number;
  timestamp: number;
}

export interface GameResult {
  gameId: string;
  versionId: string;
  score: number;             // 0-100
  independent: number;
  assisted: number;
  miss: number;
  recalled: number;
  retained: number;
  total: number;
  nextReview: number;
}

export interface GameManifest {
  id: string;
  title: string;
  coverId: string;
  description: string;
  learningOutcomes: string[];
  prerequisiteSkills: string[];
  levelModes: string[];
  rulesVersion: string;
  howToPlaySteps: string[];
  tutorialVariantId: string;
  variants: any[];
  requiredAssets: string[];
  estimatedDuration: number;
  resultsKind: 'win-loss' | 'practice' | 'assessment';
  accessibilityMode: boolean;
}

// Generate a deterministic attempt ID
export function generateAttemptId(): string {
  return `att_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// Simple seeded RNG
export class SeededRNG {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next(): number {
    // xorshift32
    this.seed ^= this.seed << 13;
    this.seed ^= this.seed >>> 17;
    this.seed ^= this.seed << 5;
    return (this.seed >>> 0) / 0xFFFFFFFF;
  }
  nextInt(max: number): number {
    return Math.floor(this.next() * max);
  }
}

// Create initial game state
export function createGameState(
  gameId: string,
  variant: any,
  seed?: number
): GameState {
  const rngSeed = seed ?? Date.now() & 0xFFFFFFFF;
  return {
    version: variant.rulesVersion ?? '1.0',
    phase: 'idle',
    turn: 1,
    turnActor: 'learner',
    round: 0,
    selected: null,
    boardSlots: {},
    positions: {},
    questionId: null,
    hints: [],
    attempts: 0,
    seed: rngSeed,
    rngCursor: 0,
    animationIntent: null,
    motionToken: null,
    attemptId: null,
    result: null,
    savedAt: Date.now(),
  };
}

// Transition validator — ensures valid phase transitions
export function canTransition(from: GamePhase, to: GamePhase): boolean {
  const valid: Record<GamePhase, GamePhase[]> = {
    idle: ['tutorial', 'ready'],
    tutorial: ['ready'],
    ready: ['choosing', 'rolling', 'awaitingAnswer'],
    choosing: ['animating', 'awaitingAnswer', 'ready'],
    rolling: ['animating'],
    animating: ['awaitingAnswer', 'evaluating', 'ready'],
    awaitingAnswer: ['evaluating', 'feedback'],
    evaluating: ['feedback'],
    feedback: ['nextTurn|results', 'ready'],
    'nextTurn|results': ['ready', 'results'],
    results: ['idle', 'ready'],
  };
  return valid[from]?.includes(to) ?? false;
}

// Score computation — independent correct = practice success evidence
export function computeGameResult(
  attempts: GameAttempt[],
  totalQuestions: number
): GameResult {
  const independent = attempts.filter((a) => a.outcome === 'independent').length;
  const assisted = attempts.filter((a) => a.outcome === 'assisted').length;
  const miss = attempts.filter((a) => a.outcome === 'miss').length;
  const total = attempts.length;
  const score = total > 0 ? Math.round(((independent * 2 + assisted) / (total * 2)) * 100) : 0;

  return {
    gameId: '',
    versionId: '',
    score,
    independent,
    assisted,
    miss,
    recalled: 0,
    retained: 0,
    total,
    nextReview: Date.now() + 86400000, // default 1 day
  };
}

export const PHASES: GamePhase[] = [
  'idle',
  'tutorial',
  'ready',
  'choosing',
  'rolling',
  'animating',
  'awaitingAnswer',
  'evaluating',
  'feedback',
  'results',
];
