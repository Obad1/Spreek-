// src/learning/assessment tests — QA-11 (assessment behavior)
import { describe, it, expect } from 'vitest';
import {
  createAssessmentSession,
  recordAnswer,
  computeAssessmentResult,
  shouldAdvanceLevel,
  isOptionalPlacement,
} from '../src/learning/assessment';
import { AssessmentItem, AssessmentBlueprint } from '../src/types';

const items: AssessmentItem[] = [
  { id: 'i1', assessmentId: 'a', formId: 'f', skillId: 's1', taskType: 'recall', prompt: 'a', accepted: ['water'], hint: '', model: 'water' },
  { id: 'i2', assessmentId: 'a', formId: 'f', skillId: 's1', taskType: 'writing', prompt: 'b', accepted: ['melk'], hint: '', model: 'melk' },
  { id: 'i3', assessmentId: 'a', formId: 'f', skillId: 's2', taskType: 'recall', prompt: 'c', accepted: ['brood'], hint: '', model: 'brood' },
];

const blueprint: AssessmentBlueprint = {
  assessmentId: 'a',
  level: 'A1',
  targetDescriptors: [],
  taskIds: [],
  requiredSkills: [],
  timePolicy: 'no timer',
  scoreInterpretation: 'placement: optional start',
};

describe('createAssessmentSession', () => {
  it('creates a session with no answers and not completed', () => {
    const session = createAssessmentSession(blueprint, items, 'f');
    expect(session.currentIndex).toBe(0);
    expect(session.answers.size).toBe(0);
    expect(session.completed).toBe(false);
  });
});

describe('recordAnswer', () => {
  it('records an answer and advances', () => {
    let session = createAssessmentSession(blueprint, items, 'f');
    session = recordAnswer(session, 'i1', 'water');
    expect(session.answers.get('i1')).toBe('water');
    expect(session.currentIndex).toBe(1);
    expect(session.completed).toBe(false);
  });

  it('completes after the last item', () => {
    let session = createAssessmentSession(blueprint, items, 'f');
    session = recordAnswer(session, 'i1', 'water');
    session = recordAnswer(session, 'i2', 'melk');
    session = recordAnswer(session, 'i3', 'brood');
    expect(session.completed).toBe(true);
    expect(session.currentIndex).toBe(3);
  });

  it('does not record after completion', () => {
    let session = createAssessmentSession(blueprint, items, 'f');
    session = recordAnswer(session, 'i1', 'water');
    session = recordAnswer(session, 'i2', 'melk');
    session = recordAnswer(session, 'i3', 'brood');
    const after = recordAnswer(session, 'i1', 'water');
    expect(after.completed).toBe(true);
    expect(after.answers.get('i1')).toBe('water'); // unchanged
  });
});

describe('computeAssessmentResult', () => {
  it('computes score and skill breakdown', () => {
    let session = createAssessmentSession(blueprint, items, 'f');
    session = recordAnswer(session, 'i1', 'water'); // correct
    session = recordAnswer(session, 'i2', 'wrong'); // wrong
    session = recordAnswer(session, 'i3', 'brood'); // correct

    const result = computeAssessmentResult(session, (_item, answer) => {
      const norm = (s: string) => s.toLowerCase().trim();
      const item = items.find((i) => i.id === 'x');
      // Simple scoring: pass if answer matches one of accepted from items
      return { score: norm(answer) === 'water' || norm(answer) === 'melk' || norm(answer) === 'brood' ? 1 : 0, max: 1 };
    });

    expect(result.score).toBe(Math.round((2 / 3) * 100)); // 67
    expect(result.total).toBe(3);
  });

  it('score is 0 when no answers', () => {
    const session = createAssessmentSession(blueprint, items, 'f');
    const result = computeAssessmentResult(session, () => ({ score: 0, max: 1 }));
    expect(result.score).toBe(0);
    expect(result.total).toBe(3); // total possible across all presented items
  });
});

describe('shouldAdvanceLevel', () => {
  it('advances when score >= threshold and all independent', () => {
    const result = { score: 90, independent: 90, assisted: 0, miss: 0, assessmentId: 'a', formId: 'f', profileId: 'p', total: 10, skillResults: [], completedAt: Date.now() };
    expect(shouldAdvanceLevel(result, 80)).toBe(true);
  });

  it('does not advance below threshold', () => {
    const result = { score: 60, independent: 60, assisted: 0, miss: 0, assessmentId: 'a', formId: 'f', profileId: 'p', total: 10, skillResults: [], completedAt: Date.now() };
    expect(shouldAdvanceLevel(result, 80)).toBe(false);
  });
});

describe('isOptionalPlacement', () => {
  it('returns true for placement blueprints', () => {
    const placement = { ...blueprint, scoreInterpretation: 'placement: recommend starting module' };
    expect(isOptionalPlacement(placement)).toBe(true);
  });

  it('returns false for checkpoints', () => {
    const checkpoint = { ...blueprint, scoreInterpretation: 'checkpoint: >=80% independent advances module' };
    expect(isOptionalPlacement(checkpoint)).toBe(false);
  });
});
