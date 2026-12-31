// src/games/claim-square.ts — §5.2 Game 02 Tactical Grid / Claim the Square
// 3×3 board, teal circular marker (learner), orange diamond marker (computer),
// correct answers claim squares, bot deterministic strategy

import { GameManifest, GameState, createGameState, generateAttemptId, canTransition, computeGameResult, GameAttempt } from './engine';
import { matchAnswer, esc, norm } from '../types';
import { speak, playClip } from '../media/audio';
import { announce } from '../accessibility/a11y';

export const CLAIM_SQUARE_MANIFEST: GameManifest = {
  id: 'claim-square',
  title: 'Claim the Square',
  coverId: 'cover-claim-square',
  description: 'Tic-tac-toe against the computer. Answer Dutch questions correctly to claim squares. Three in a row wins.',
  learningOutcomes: [
    'Recognise vocabulary and grammar by sound and meaning',
    'Answer independently without hints to claim squares',
    'Apply Dutch in a strategic game context',
  ],
  prerequisiteSkills: ['vocab-basic', 'grammar-present'],
  levelModes: ['Pre-A1', 'A1', 'A2'],
  rulesVersion: '1.0',
  howToPlaySteps: [
    'Select an empty square.',
    'A correct answer claims a square. Two correct answers with a hint earn one square.',
    'The computer then takes its turn.',
    'Three in a row (row, column, or diagonal) wins.',
    'If all 9 squares fill with no line, it is a draw.',
  ],
  tutorialVariantId: 'tutorial-first-move',
  variants: [],
  requiredAssets: ['char-child', 'char-coach'],
  estimatedDuration: 180,
  resultsKind: 'win-loss',
  accessibilityMode: true,
};

export interface CellState { kind: 'empty' | 'learner' | 'bot'; itemId?: string; item?: any }

export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],             // diagonals
];

export function createClaimSquareState(level: 'Pre-A1' | 'A1' | 'A2' = 'A1', difficulty: 'easy' | 'standard' = 'standard'): GameState {
  const state = createGameState('claim-square', CLAIM_SQUARE_MANIFEST);
  state.phase = 'ready';
  state.boardSlots = {};
  state.positions = { partialCredit: 0 };
  state.boardSlots.level = level;
  state.boardSlots.difficulty = difficulty;
  for (let i = 0; i < 9; i++) {
    state.boardSlots[String(i)] = { kind: 'empty' };
  }
  state.turn = 1;
  state.turnActor = 'learner';
  state.round = 0;
  state.hints = [];
  return state;
}

export function getEmptyCells(state: GameState): number[] {
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(
    (i) => (state.boardSlots[String(i)] as CellState).kind === 'empty'
  );
}

export function evaluateClaimSquareAnswer(
  answer: string,
  accepted: string[],
  hint: string
): { ok: boolean; msg: string } {
  const result = matchAnswer(answer, accepted);
  return {
    ok: result.ok,
    msg: result.ok ? 'Correct — square claimed.' : `Not quite. ${hint}`,
  };
}

export function claimCell(state: GameState, index: number, outcome: 'independent' | 'assisted' | 'miss'): GameState {
  const board = { ...state.boardSlots };
  if ((board[String(index)] as CellState).kind !== 'empty') return state;

  let partialCredit = state.positions.partialCredit ?? 0;
  if (outcome === 'assisted') partialCredit += 0.5;
  if (outcome === 'independent' || (outcome === 'assisted' && partialCredit >= 1)) {
    board[String(index)] = { kind: 'learner' };
    if (outcome === 'assisted') partialCredit -= 1;
  }
  return { ...state, positions: { ...state.positions, partialCredit }, boardSlots: board, phase: 'evaluating' };
}

export function checkWinner(board: Record<string, CellState>): 'learner' | 'bot' | 'draw' | null {
  for (const line of WIN_LINES) {
    const a = board[String(line[0])] as CellState;
    const b = board[String(line[1])] as CellState;
    const c = board[String(line[2])] as CellState;
    if (a.kind !== 'empty' && a.kind === b.kind && b.kind === c.kind) {
      return a.kind;
    }
  }
  const empties = Array.from({ length: 9 }, (_, index) => board[String(index)]).filter((cell) => cell.kind === 'empty').length;
  if (empties === 0) return 'draw';
  return null;
}

export function botMove(state: GameState): { index: number; kind: 'win' | 'block' | 'center' | 'corner' | 'random' } {
  const board = state.boardSlots as Record<string, CellState>;
  const empties = getEmptyCells(state);

  if (state.boardSlots.difficulty === 'easy') {
    return { index: empties[Math.floor(Math.random() * empties.length)], kind: 'random' };
  }

  // Win if possible
  for (const line of WIN_LINES) {
    const cells = line.map((i) => board[String(i)] as CellState);
    const botCount = cells.filter((c) => c.kind === 'bot').length;
    const emptyIdx = cells.findIndex((c) => c.kind === 'empty');
    if (botCount === 2 && emptyIdx >= 0) return { index: line[emptyIdx], kind: 'win' };
  }

  // Block learner win
  for (const line of WIN_LINES) {
    const cells = line.map((i) => board[String(i)] as CellState);
    const learnerCount = cells.filter((c) => c.kind === 'learner').length;
    const emptyIdx = cells.findIndex((c) => c.kind === 'empty');
    if (learnerCount === 2 && emptyIdx >= 0) return { index: line[emptyIdx], kind: 'block' };
  }

  // Center
  if (board['4']?.kind === 'empty') return { index: 4, kind: 'center' };

  // Corner
  for (const c of [0, 2, 6, 8]) {
    if (board[String(c)]?.kind === 'empty') return { index: c, kind: 'corner' };
  }

  // Random empty
  const empty = empties[Math.floor(Math.random() * empties.length)];
  return { index: empty, kind: 'random' };
}
