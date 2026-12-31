// src/learning/lesson-engine.ts — §3.6 Lesson task phases, evidence and completion
// Task types: introduce, guide, remove, demonstrate, apply
// Exercise types: audio, picture, recall, sentence, writing, reading, object

import { LessonTask, Lesson, SkillMastery, AppState, norm, matchAnswer, esc, DAY_MS, INTERVALS_DAYS, todayKey } from '../types';
import { put, get, recordPractice } from '../data/storage';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export interface LessonSession {
  lessonId: string;
  taskIndex: number;
  completed: boolean;
  taskResults: Array<{ taskId: string; outcome: 'independent' | 'assisted' | 'miss'; score: number }>;
}

export function createLessonSession(lesson: Lesson): LessonSession {
  return {
    lessonId: lesson.id,
    taskIndex: 0,
    completed: false,
    taskResults: [],
  };
}

export function isTaskMandatory(task: LessonTask): boolean {
  // All task types are mandatory for lesson completion unless marked optional
  return task.type !== 'demonstrate';
}

export function gradeTask(
  task: LessonTask,
  answer: string,
  hintUsed: boolean = false
): { outcome: 'independent' | 'assisted' | 'miss'; score: number; matched?: string; explanation: string } {
  const result = matchAnswer(answer, task.accepted);

  if (result.ok) {
    const outcome = hintUsed ? 'assisted' : 'independent';
    const score = hintUsed ? 1 : 2;
    return {
      outcome,
      score,
      matched: result.matched,
      explanation: task.reason || 'Correct.',
    };
  }

  // Wrong answer — miss
  return {
    outcome: 'miss',
    score: 0,
    explanation: task.hint || 'Not quite. Try again or see the model answer.',
  };
}

export function scheduleSkill(
  mastery: SkillMastery,
  outcome: 'independent' | 'assisted' | 'miss',
  todayKey: string
): SkillMastery {
  const now = Date.now();
  const next = { ...mastery };

  if (outcome === 'independent') {
    next.independent += 1;
    // BUG-05: only advance if the item is actually due (now >= nextReview).
    // Early practice records outcome but does not advance or postpone.
    if (now >= mastery.nextReview && next.lastAdvance !== todayKey) {
      // Advance stage: 0→1→2→3→4, cap at 4
      const stages: number[] = [0, 1, 2, 3, 4];
      const currentIdx = stages.indexOf(next.stage as number);
      const nextIdx = Math.min(currentIdx + 1, stages.length - 1);
      next.stage = stages[nextIdx] as 0 | 1 | 2 | 3 | 4;
      next.lastAdvance = todayKey;
      // Schedule next review: stage 1→+1d, stage 2→+3d, stage 3→+7d, stage 4→+14d
      const intervalIdx = Math.min(next.stage - 1, INTERVALS_DAYS.length - 1);
      next.nextReview = now + INTERVALS_DAYS[intervalIdx] * DAY_MS;
    }
    // If early (before due), record practice but don't advance or postpone.
  } else if (outcome === 'assisted') {
    next.assisted += 1;
    // Hint retains current stage — schedule tomorrow
    next.nextReview = mastery.nextReview > now
      ? Math.min(mastery.nextReview, now + DAY_MS)
      : now + DAY_MS;
  } else {
    // BUG-06: miss resets to stage 1 (+1 day) per §3.6.
    // If truly unseen (stage 0), keep stage 0 until taught.
    next.miss += 1;
    if (next.stage > 0) {
      next.stage = 1 as 1;
    }
    next.nextReview = now + INTERVALS_DAYS[0] * DAY_MS;
    next.lastAdvance = todayKey;
  }

  return next;
}

export function computeLessonStatus(
  session: LessonSession,
  lesson: Lesson,
  taskResults: Map<string, 'independent' | 'assisted' | 'miss'>
): 'not-started' | 'in-progress' | 'completed' | 'review-due' | 'retained' | 'applied' {
  if (session.completed) return 'completed';

  // BUG-04: completion derives from required task IDs (and any final checkpoint),
  // not from the task index reaching the end of the task list.
  const requiredTaskIds: string[] = lesson.requiredTaskIds ??
    lesson.tasks.filter(isTaskMandatory).map((t) => t.id);

  if (requiredTaskIds.length > 0) {
    const requiredComplete = requiredTaskIds.every((id: string) => {
      const r = taskResults.get(id);
      return r === 'independent' || r === 'assisted';
    });
    if (requiredComplete) return 'completed';
  }

  return 'in-progress';
}

export function getDueMastery(masteries: SkillMastery[]): SkillMastery[] {
  const now = Date.now();
  return masteries
    .filter((m) => m.nextReview <= now)
    .sort((a, b) => a.nextReview - b.nextReview);
}

export async function saveAttempt(
  profileId: string,
  attempt: { id: string; ts: number; skillId: string; lessonId?: string; gameId?: string; outcome: 'independent' | 'assisted' | 'miss'; score: number; signal: string; hintUsed: boolean; readingSupported: boolean }
): Promise<void> {
  await put('attempts', { ...attempt, attemptId: attempt.id, profileId, occurredAt: attempt.ts });
}

export async function saveMastery(profileId: string, mastery: SkillMastery): Promise<void> {
  await put('mastery', mastery);
}

export async function saveLessonProgress(
  profileId: string,
  lessonId: string,
  status: 'not-started' | 'in-progress' | 'completed' | 'review-due' | 'retained' | 'applied'
): Promise<void> {
  await put('preferences', { id: `profile:${profileId}:lesson_${lessonId}`, profileId, lessonId, status, updatedAt: Date.now() });
}

export function announceFeedback(outcome: 'independent' | 'assisted' | 'miss', message: string): void {
  announce(`${outcome === 'independent' ? 'Correct' : outcome === 'assisted' ? 'Assisted' : 'Incorrect'}. ${message}`);
}

export async function recordWrittenPractice(
  profileId: string,
  lesson: Lesson,
  task: LessonTask,
  attemptId: string,
  outcome: 'independent' | 'assisted' | 'miss',
  answer: string,
): Promise<void> {
  const skillId = task.id;
  const occurredAt = Date.now();
  const modality = 'writing';
  const attempt = {
    attemptId, profileId, skillId, modality, occurredAt,
    lessonId: lesson.id, taskId: task.id, contentVersion: '4.6',
    conceptId: task.skill, outcome, answer,
  };
  await recordPractice<SkillMastery, typeof attempt>(attempt, (previous) => ({
    ...scheduleSkill(previous ?? {
      id: task.id,
      skillId,
      name: lesson.title,
      module: lesson.module,
      type: modality,
      signal: task.signal,
      stage: 0,
      nextReview: occurredAt,
      independent: 0,
      assisted: 0,
      miss: 0,
      lastAdvance: '',
    }, outcome, todayKey()),
    profileId,
    modality,
  }));
}
