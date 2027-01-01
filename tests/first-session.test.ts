import { describe, expect, it } from 'vitest';
import { firstSessionStage } from '../src/learning/first-session';

const start = { lessonComplete: false, crosswordComplete: false, requestSaved: false, reviewed: false };

describe('first-session walkthrough', () => {
  it('requires the written lesson, grid and saved counter request in order', () => {
    expect(firstSessionStage(start, 50)).toBe('lesson');
    expect(firstSessionStage({ ...start, lessonComplete: true }, 50)).toBe('crossword');
    expect(firstSessionStage({ ...start, lessonComplete: true, crosswordComplete: true }, 50)).toBe('crossword');
  });

  it('distinguishes scheduled, due and completed review', () => {
    const saved = { lessonComplete: true, crosswordComplete: true, requestSaved: true, reviewed: false, nextReview: 100 };
    expect(firstSessionStage(saved, 99)).toBe('waiting');
    expect(firstSessionStage(saved, 100)).toBe('review');
    expect(firstSessionStage({ ...saved, reviewed: true, nextReview: 200 }, 100)).toBe('complete');
  });
});
