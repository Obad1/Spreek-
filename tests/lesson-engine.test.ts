// src/learning/lesson-engine tests — BUG-05, BUG-06
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  scheduleSkill,
  gradeTask,
  computeLessonStatus,
  getDueMastery,
  createLessonSession,
  isTaskMandatory,
} from '../src/learning/lesson-engine';
import { SkillMastery, Lesson, LessonTask } from '../src/types';

vi.mock('../src/data/storage', () => ({ put: vi.fn(), get: vi.fn() }));
vi.mock('../src/media/audio', () => ({ speak: vi.fn() }));
vi.mock('../src/accessibility/a11y', () => ({ announce: vi.fn() }));

const now = 1_700_000_000_000;
const todayKey = '2023-11-15';
const DAY_MS = 86400000;

function makeMastery(overrides: Partial<SkillMastery> = {}): SkillMastery {
  return {
    id: 'm1',
    profileId: 'p1',
    skillId: 's1',
    stage: 0,
    independent: 0,
    assisted: 0,
    miss: 0,
    lastAdvance: null,
    nextReview: now,
    ...overrides,
  } as SkillMastery;
}

function makeTask(overrides: Partial<LessonTask> = {}): LessonTask {
  return {
    id: 't1',
    type: 'introduce',
    prompt: 'Say hello',
    accepted: ['hallo', 'hallo!'],
    reason: 'Correct.',
    hint: 'Try again.',
    ...overrides,
  } as LessonTask;
}

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: 'lesson-1',
    level: 'A1',
    title: 'Test',
    tasks: [makeTask(), makeTask({ id: 't2', type: 'demonstrate' })],
    ...overrides,
  } as Lesson;
}

describe('scheduleSkill — BUG-05 / BUG-06', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('advances stage only when now >= nextReview (BUG-05)', () => {
    const m = makeMastery({ stage: 0, nextReview: now, lastAdvance: null });
    const updated = scheduleSkill(m, 'independent', todayKey);
    expect(updated.stage).toBe(1);
    expect(updated.nextReview).toBeGreaterThan(now);
  });

  it('does NOT advance when early (before nextReview) — BUG-05', () => {
    const m = makeMastery({ stage: 0, nextReview: now + DAY_MS * 2, lastAdvance: null });
    const updated = scheduleSkill(m, 'independent', todayKey);
    expect(updated.stage).toBe(0);
    expect(updated.nextReview).toBe(now + DAY_MS * 2);
    expect(updated.independent).toBe(1); // practice recorded
  });

  it('assisted keeps stage and schedules tomorrow (hint retain stage)', () => {
    const m = makeMastery({ stage: 3 });
    const updated = scheduleSkill(m, 'assisted', todayKey);
    expect(updated.stage).toBe(3);
    expect(updated.assisted).toBe(1);
    expect(updated.nextReview).toBe(now + DAY_MS);
  });

  it('miss resets to stage 1 (+1 day) when stage > 0 — BUG-06', () => {
    const m = makeMastery({ stage: 3 });
    const updated = scheduleSkill(m, 'miss', todayKey);
    expect(updated.stage).toBe(1);
    expect(updated.miss).toBe(1);
    expect(updated.nextReview).toBe(now + DAY_MS);
  });

  it('miss keeps stage 0 when truly unseen — BUG-06', () => {
    const m = makeMastery({ stage: 0 });
    const updated = scheduleSkill(m, 'miss', todayKey);
    expect(updated.stage).toBe(0);
    expect(updated.miss).toBe(1);
  });

  it('caps stage at 6', () => {
    const m = makeMastery({ stage: 6, nextReview: now, lastAdvance: null });
    const updated = scheduleSkill(m, 'independent', todayKey);
    expect(updated.stage).toBe(6);
  });

  it('intervals: stage1=+1d, stage2=+3d, stage3=+7d, stage4=+14d, stage5=+30d, stage6=+60d', () => {
    const stages = [1, 2, 3, 4, 5, 6];
    const expected = [DAY_MS * 1, DAY_MS * 3, DAY_MS * 7, DAY_MS * 14, DAY_MS * 30, DAY_MS * 60];
    stages.forEach((stage, i) => {
      const m = makeMastery({ stage: stage - 1, nextReview: now, lastAdvance: null });
      const updated = scheduleSkill(m, 'independent', todayKey);
      expect(updated.nextReview).toBe(now + expected[i]);
    });
  });
});

describe('gradeTask', () => {
  it('accepts correct answer as independent', () => {
    const task = makeTask({ accepted: ['hallo'] });
    const r = gradeTask(task, 'hallo');
    expect(r.outcome).toBe('independent');
    expect(r.score).toBe(2);
  });

  it('accepted with hint is assisted', () => {
    const task = makeTask({ accepted: ['hallo'] });
    const r = gradeTask(task, 'hallo', true);
    expect(r.outcome).toBe('assisted');
    expect(r.score).toBe(1);
  });

  it('wrong answer is miss', () => {
    const task = makeTask({ accepted: ['hallo'] });
    const r = gradeTask(task, 'bye');
    expect(r.outcome).toBe('miss');
    expect(r.score).toBe(0);
  });
});

describe('computeLessonStatus', () => {
  it('completed when all mandatory done and index at end', () => {
    const session = createLessonSession(makeLesson());
    session.taskIndex = 2;
    session.completed = true;
    const results = new Map([['t1', 'independent']]);
    expect(computeLessonStatus(session, makeLesson(), results)).toBe('completed');
  });

  it('in-progress when mandatory not complete', () => {
    const session = createLessonSession(makeLesson());
    session.taskIndex = 2;
    const results = new Map(); // t1 not graded
    expect(computeLessonStatus(session, makeLesson(), results)).toBe('in-progress');
  });

  it('demonstrate task is not mandatory', () => {
    const task = makeTask({ id: 't2', type: 'demonstrate' });
    expect(isTaskMandatory(task)).toBe(false);
    const task2 = makeTask({ id: 't1', type: 'introduce' });
    expect(isTaskMandatory(task2)).toBe(true);
  });
});

describe('getDueMastery', () => {
  it('returns only due masteries sorted by nextReview', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const m1 = makeMastery({ id: 'a', nextReview: now - 1000 });
    const m2 = makeMastery({ id: 'b', nextReview: now + DAY_MS });
    const m3 = makeMastery({ id: 'c', nextReview: now - 5000 });
    const result = getDueMastery([m1, m2, m3]);
    expect(result.map((m) => m.id)).toEqual(['c', 'a']);
    vi.useRealTimers();
  });
});
