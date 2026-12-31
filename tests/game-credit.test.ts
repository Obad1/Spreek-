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
