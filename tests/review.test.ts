// src/learning/review tests — QA-04 (review schedule)
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  buildReviewQueue,
  suggestReviewPlan,
  reviewRecommendation,
  skillStatusLabel,
} from '../src/learning/review';
import { SkillMastery } from '../src/types';

const NOW = 1_700_000_000_000;

function makeMastery(skillId: string, stage: number, daysFromNow: number): SkillMastery {
  return {
    id: `m-${skillId}`,
    skillId,
    name: skillId,
    module: 'm',
    type: 'skill',
    signal: 'recognition',
    stage: stage as 0 | 1 | 2 | 3 | 4,
    nextReview: NOW + daysFromNow * 86400000,
    independent: 0,
    assisted: 0,
    miss: 0,
    lastAdvance: '2023-01-01',
  };
}

describe('buildReviewQueue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns only due masteries sorted by nextReview', () => {
    const masteries = [
      makeMastery('s1', 0, -1),   // due yesterday
      makeMastery('s2', 2, 5),    // due in 5 days
      makeMastery('s3', 1, -2),   // due 2 days ago
      makeMastery('s4', 3, 10),   // due in 10 days
    ];
    const queue = buildReviewQueue(masteries);
    const ids = queue.map((q) => q.skillId);
    expect(ids).toEqual(['s3', 's1']); // s3 (2 days ago) before s1 (1 day ago)
    expect(ids).not.toContain('s2');
    expect(ids).not.toContain('s4');
  });

  it('sorts by nextReview ascending', () => {
    const masteries = [
      makeMastery('s-a', 0, -5),
      makeMastery('s-b', 0, -1),
      makeMastery('s-c', 0, -3),
    ];
    const queue = buildReviewQueue(masteries);
    const ids = queue.map((q) => q.skillId);
    expect(ids).toEqual(['s-a', 's-c', 's-b']);
  });
});

describe('suggestReviewPlan', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('caps the queue at maxItems', () => {
    const masteries = [
      makeMastery('s1', 0, -1),
      makeMastery('s2', 0, -2),
      makeMastery('s3', 0, -3),
    ];
    const queue = buildReviewQueue(masteries);
    const plan = suggestReviewPlan(queue, 2);
    expect(plan.length).toBe(2);
  });

  it('returns empty array for no due items', () => {
    const masteries = [makeMastery('s1', 0, 30)]; // due in 30 days
    const queue = buildReviewQueue(masteries);
    const plan = suggestReviewPlan(queue, 10);
    expect(plan.length).toBe(0);
  });
});

describe('reviewRecommendation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('says overdue for past due dates', () => {
    const m = makeMastery('s1', 0, -2);
    expect(reviewRecommendation(m)).toContain('overdue');
  });

  it('says due today for today', () => {
    const m = makeMastery('s1', 0, 0);
    expect(reviewRecommendation(m)).toContain('today');
  });

  it('says due tomorrow', () => {
    const m = makeMastery('s1', 0, 1);
    expect(reviewRecommendation(m)).toContain('tomorrow');
  });

  it('says due in N days', () => {
    const m = makeMastery('s1', 0, 5);
    expect(reviewRecommendation(m)).toContain('Due in 5 days.');
  });
});

describe('skillStatusLabel', () => {
  it('maps stages to labels', () => {
    expect(skillStatusLabel(makeMastery('s1', 0, 0))).toBe('New');
    expect(skillStatusLabel(makeMastery('s1', 1, 0))).toBe('Practising');
    expect(skillStatusLabel(makeMastery('s1', 2, 0))).toBe('Remembered');
    expect(skillStatusLabel(makeMastery('s1', 3, 0))).toBe('Ready to apply');
    expect(skillStatusLabel(makeMastery('s1', 4, 0))).toBe('Ready to apply');
  });
});
