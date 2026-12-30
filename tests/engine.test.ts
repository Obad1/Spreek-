// src/games/engine tests — phase transitions + scoring
import { describe, it, expect } from 'vitest';
import {
  canTransition,
  computeGameResult,
  createGameState,
  PHASES,
  GamePhase,
} from '../src/games/engine';

describe('canTransition', () => {
  const cases: Array<[GamePhase, GamePhase, boolean]> = [
    ['idle', 'tutorial', true],
    ['idle', 'ready', true],
    ['idle', 'rolling', false],
    ['tutorial', 'ready', true],
    ['ready', 'choosing', true],
    ['ready', 'rolling', true],
    ['ready', 'awaitingAnswer', true],
    ['ready', 'feedback', false],
    ['rolling', 'animating', true],
    ['animating', 'awaitingAnswer', true],
    ['animating', 'evaluating', true],
    ['awaitingAnswer', 'evaluating', true],
    ['evaluating', 'feedback', true],
    ['feedback', 'nextTurn', true],
    ['feedback', 'ready', true],
    ['results', 'idle', true],
  ];

  it.each(cases)('allows %s -> %s: %s', (from, to, expected) => {
    expect(canTransition(from, to)).toBe(expected);
  });
});

describe('createGameState', () => {
  it('initializes motionToken and attemptId to null (BUG-09)', () => {
    const state = createGameState('railway', { rulesVersion: '1.0' });
    expect(state.motionToken).toBeNull();
    expect(state.attemptId).toBeNull();
    expect(state.phase).toBe('idle');
  });
});

describe('computeGameResult', () => {
  it('computes score: independent=2pts, assisted=1pt', () => {
    const attempts = [
      { attemptId: 'a1', outcome: 'independent', score: 2, timestamp: 1 },
      { attemptId: 'a2', outcome: 'assisted', score: 1, timestamp: 2 },
      { attemptId: 'a3', outcome: 'miss', score: 0, timestamp: 3 },
    ];
    const r = computeGameResult(attempts, 3);
    expect(r.independent).toBe(1);
    expect(r.assisted).toBe(1);
    expect(r.miss).toBe(1);
    expect(r.total).toBe(3);
    expect(r.score).toBe(Math.round(((2 + 1) / (3 * 2)) * 100)); // 50
  });

  it('score 0 when no attempts', () => {
    const r = computeGameResult([], 0);
    expect(r.score).toBe(0);
    expect(r.total).toBe(0);
  });
});

describe('PHASES', () => {
  it('lists all phases in order', () => {
    expect(PHASES).toEqual([
      'idle',
      'tutorial',
      'ready',
      'choosing',
      'rolling',
      'animating',
      'awaitingAnswer',
      'evaluating',
      'feedback',
      'nextTurn',
      'results',
    ]);
  });
});
