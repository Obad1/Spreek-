// src/screens/assessment screen regression — answers are kept and graded once (§3.7, P0).
// Reproduces: submit answers, advance, confirm the result score is not zero.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderAssessmentScreen, PLACEMENT_BLUEPRINT, PLACEMENT_ITEMS } from '../src/screens/assessment';
import { AssessmentItem, AssessmentBlueprint } from '../src/types';

function mockRouter() {
  return { navigate: vi.fn() } as unknown as { navigate: (screen: string) => void };
}

describe('assessment screen keeps answers and grades once', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '<div id="app-main"></div>';
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('scores submitted answers instead of zero', () => {
    const router = mockRouter();
    renderAssessmentScreen(router);

    document.getElementById('assess-placement')?.click();
    vi.advanceTimersByTime(50);

    for (const item of PLACEMENT_ITEMS) {
      const input = document.getElementById('assess-input') as HTMLInputElement;
      const submit = document.getElementById('assess-submit') as HTMLButtonElement;
      expect(input).toBeTruthy();
      expect(submit.disabled).toBe(true);

      input.value = item.accepted[0];
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(submit.disabled).toBe(false);
      submit.click();
      vi.advanceTimersByTime(300);
    }

    const scoreEl = document.querySelector('.assess-score-value');
    expect(scoreEl?.textContent).toBe('100%');
  });
});
