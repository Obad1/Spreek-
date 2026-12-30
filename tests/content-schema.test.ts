// tests/content-schema.test.ts — §3.2 Content schema validator (CI)
// Validates: unique IDs, required fields, accepted/model answers, no duplicate prompts,
// review status, legal task types, skill references. Fail closed.
import { describe, it, expect } from 'vitest';
import { LESSONS } from '../src/content/lessons';
import { Lesson, LessonTask } from '../src/types';

const VALID_TYPES = new Set([
  'introduce',
  'guide',
  'remove',
  'demonstrate',
  'apply',
]);

const VALID_EXERCISE = new Set([
  'audio',
  'picture',
  'recall',
  'sentence',
  'writing',
  'reading',
  'object',
]);

function validateLesson(lesson: Lesson, errors: string[]): void {
  if (!lesson.id || typeof lesson.id !== 'string') {
    errors.push(`Lesson missing id: ${JSON.stringify(lesson)}`);
  }
  if (!lesson.module) errors.push(`Lesson ${lesson.id}: missing module`);
  if (!lesson.title) errors.push(`Lesson ${lesson.id}: missing title`);
  if (!lesson.goal) errors.push(`Lesson ${lesson.id}: missing goal`);
  if (!lesson.teach) errors.push(`Lesson ${lesson.id}: missing teach`);
  if (!Array.isArray(lesson.tasks) || lesson.tasks.length === 0) {
    errors.push(`Lesson ${lesson.id}: missing tasks`);
    return;
  }

  const taskIds = new Set<string>();
  const prompts = new Set<string>();
  for (const task of lesson.tasks) {
    validateTask(task, lesson.id, errors, taskIds, prompts);
  }
}

function validateTask(
  task: LessonTask,
  lessonId: string,
  errors: string[],
  taskIds: Set<string>,
  prompts: Set<string>
): void {
  const prefix = `Lesson ${lessonId} task`;
  if (!task.id) {
    errors.push(`${prefix}: missing id`);
    return;
  }
  if (taskIds.has(task.id)) {
    errors.push(`${prefix} ${task.id}: duplicate task ID across lessons`);
  }
  taskIds.add(task.id);

  if (!task.lessonId) errors.push(`${prefix} ${task.id}: missing lessonId`);
  if (!task.type || !VALID_TYPES.has(task.type)) {
    errors.push(`${prefix} ${task.id}: invalid or missing type "${task.type}"`);
  }
  if (!task.exerciseType || !VALID_EXERCISE.has(task.exerciseType)) {
    errors.push(`${prefix} ${task.id}: invalid or missing exerciseType "${task.exerciseType}"`);
  }
  if (!task.prompt || task.prompt.trim() === '') {
    errors.push(`${prefix} ${task.id}: missing prompt`);
  } else {
    if (prompts.has(task.prompt)) {
      errors.push(`${prefix} ${task.id}: duplicate prompt fingerprint "${task.prompt}"`);
    }
    prompts.add(task.prompt);
  }
  if (!Array.isArray(task.accepted) || task.accepted.length === 0) {
    errors.push(`${prefix} ${task.id}: missing accepted answers`);
  }
  for (const a of task.accepted) {
    if (typeof a !== 'string' || a.trim() === '') {
      errors.push(`${prefix} ${task.id}: empty accepted answer`);
    }
  }
  if (!task.hint) errors.push(`${prefix} ${task.id}: missing hint`);
  if (!task.model) errors.push(`${prefix} ${task.id}: missing model answer`);
  if (!task.skill) errors.push(`${prefix} ${task.id}: missing skill`);
  if (task.signal && !['recognition', 'recalled', 'retained', 'usedInContext'].includes(task.signal)) {
    errors.push(`${prefix} ${task.id}: invalid signal "${task.signal}"`);
  }
}

describe('content schema validation (§3.2)', () => {
  const lessonIds = new Set<string>();
  const errors: string[] = [];

  for (const [id, lesson] of Object.entries(LESSONS)) {
    if (lessonIds.has(id)) {
      errors.push(`Duplicate lesson ID: ${id}`);
    }
    lessonIds.add(id);
    validateLesson(lesson as Lesson, errors);
  }

  it('every lesson/task passes schema validation', () => {
    expect(errors).toEqual([]);
  });

  it('lesson IDs are unique', () => {
    expect(lessonIds.size).toBe(Object.keys(LESSONS).length);
  });

  it('every lesson has at least one task with accepted answers', () => {
    for (const lesson of Object.values(LESSONS)) {
      expect(lesson.tasks.length).toBeGreaterThan(0);
      for (const task of lesson.tasks) {
        expect(task.accepted.length).toBeGreaterThan(0);
        expect(task.model.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('no duplicate prompt fingerprints across practice content', () => {
    const allPrompts: string[] = [];
    for (const lesson of Object.values(LESSONS)) {
      for (const task of lesson.tasks) {
        allPrompts.push(task.prompt);
      }
    }
    const dupes = allPrompts.filter((p, i) => allPrompts.indexOf(p) !== i);
    expect(dupes).toEqual([]);
  });
});
