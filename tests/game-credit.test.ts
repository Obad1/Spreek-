import { describe, expect, it } from 'vitest';
import { progressCredit } from '../src/games/progress-credit';
import { botMove, claimCell, createClaimSquareState } from '../src/games/claim-square';
import { checkWin, createRailwayState, moveTrain } from '../src/games/railway';
import { DAILY_REVIEW_LIMIT, reviewsCompletedToday, suggestReviewPlan } from '../src/learning/review';

describe('game and review guardrails', () => {
  it('saves partial Tactical Grid credit until two assisted answers earn one square', () => {
    expect(progressCredit(true, false)).toBe(1);
    expect(progressCredit(false, true)).toBe(0);
    const first = claimCell(createClaimSquareState('A1', 'easy'), 0, 'assisted');
    expect(first.boardSlots['0']).toEqual({ kind: 'empty' });
    expect(first.positions.partialCredit).toBe(progressCredit(true, true));
    const second = claimCell(first, 1, 'assisted');
    expect(second.boardSlots['1']).toEqual({ kind: 'learner' });
    expect(second.positions.partialCredit).toBe(0);
    expect(botMove(second).kind).toBe('random');
    expect(botMove(second).index).not.toBe(1);
  });

  it('caps the short Railway route at ten stops', () => {
    const state = createRailwayState('A1', 10);
    state.positions.train = 9;
    const { newState, candidateStop } = moveTrain(state, 4);
    expect(candidateStop).toBe(10);
    expect(checkWin(newState)).toBe(true);
    expect(checkWin(createRailwayState())).toBe(false);
  });

  it('counts only daily review attempts for the active profile and caps the plan', () => {
    const now = new Date(2026, 11, 31, 16);
    const occurredAt = now.getTime() - 3600_000;
    expect(reviewsCompletedToday([
      { profileId: 'a', source: 'review', occurredAt },
      { profileId: 'a', source: 'lesson', occurredAt },
      { profileId: 'b', source: 'review', occurredAt },
      { profileId: 'a', source: 'review', occurredAt: occurredAt - 86_400_000 },
    ], 'a', now)).toBe(1);
    expect(suggestReviewPlan(Array(42).fill({}), 42)).toHaveLength(DAILY_REVIEW_LIMIT);
  });
});

describe('game challenges', () => {
  it('detective requires the matching option and evidence', async () => {
    const { createDetectiveState, evaluateDetectiveAnswer } = await import('../src/games/detective');
    const board = createDetectiveState('case-ticket');
    expect(evaluateDetectiveAnswer(board, 'ticket at station', ['clue-1', 'clue-2']).ok).toBe(false);
    expect(evaluateDetectiveAnswer(board, 'ticket on the bench', ['clue-2']).ok).toBe(false);
    expect(evaluateDetectiveAnswer(board, 'ticket on the bench', ['clue-1', 'clue-2']).ok).toBe(true);
  });

  it('house has a tappable answer for every instruction', async () => {
    const { createHouseState, evaluateHouseAnswer, HOUSE_FURNITURE, HOUSE_INSTRUCTIONS } = await import('../src/games/house');
    const board = createHouseState();
    for (const task of HOUSE_INSTRUCTIONS) {
      const target = HOUSE_FURNITURE.find((item) => item.id === task.target);
      expect(target).toBeDefined();
      expect(evaluateHouseAnswer(board, target!.nlName).ok).toBe(true);
    }
  });

  it('football moves the ball only after a matching command', async () => {
    const { createFootballState, evaluateFootballAction } = await import('../src/games/football');
    const board = createFootballState();
    expect(evaluateFootballAction(board, 'rechts').ok).toBe(false);
    expect(board.boardSlots.currentInstructionIndex).toBe(0);
    expect(evaluateFootballAction(board, 'links').ok).toBe(true);
    expect(evaluateFootballAction(board, 'terug').ok).toBe(true);
    expect(board.boardSlots.ballOwner).toBe('p2');
  });
});
