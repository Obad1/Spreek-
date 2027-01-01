import { MILK_NEXT_DAY_TASK } from './first-food';
import { LESSONS } from './lessons';
import type { Lesson, LessonTask } from '../types';

const tasks = new Map<string, { lesson: Lesson; task: LessonTask }>();
for (const lesson of Object.values(LESSONS)) {
  if (lesson.reviewStatus === 'draft') continue;
  for (const task of lesson.tasks) tasks.set(task.id, { lesson, task });
}
tasks.set(MILK_NEXT_DAY_TASK.id, { lesson: LESSONS['00D-A'], task: MILK_NEXT_DAY_TASK });

export function getReviewTask(taskId: string): { lesson: Lesson; task: LessonTask } | undefined {
  return tasks.get(taskId);
}
