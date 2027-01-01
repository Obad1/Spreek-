import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/lessons';
import { getReviewTask } from '../src/content/review-tasks';
import { MILK_NEXT_DAY_TASK } from '../src/content/first-food';

describe('reviewable course content', () => {
  it('keeps legacy draft and retired tasks out of required review', () => {
    const draft = LESSONS['40-A'];
    expect(draft.reviewStatus).toBe('draft');
    for (const task of draft.tasks) expect(getReviewTask(task.id)).toBeUndefined();
    expect(getReviewTask('retired-task')).toBeUndefined();
  });

  it('routes the original milk request to its distinct next-day prompt', () => {
    expect(getReviewTask('00D-A-counter-melk')).toEqual({
      lesson: LESSONS['00D-A'],
      task: MILK_NEXT_DAY_TASK,
    });
    const starterTask = LESSONS['00D-A'].tasks[0];
    expect(getReviewTask(starterTask.id)?.task).toBe(starterTask);
  });
});
