// src/screens/assessment screen regression — answers are kept and graded once (§3.7, P0).
// Reproduces: submit answers, advance, confirm the result score is not zero.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderAssessmentScreen, PLACEMENT_ITEMS } from '../src/screens/assessment';
import type { Router } from '../src/router';

vi.mock('../src/data/storage', () => ({ get: vi.fn(), put: vi.fn(), saveAssessmentSnapshot: vi.fn() }));

function mockRouter() {
  return { navigate: vi.fn() } as unknown as Router;
}

describe('assessment screen keeps answers and grades once', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app-main"></div>';
  });
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('scores submitted answers instead of zero', async () => {
    const router = mockRouter();
    renderAssessmentScreen(router, 'placement');

    for (const [index, item] of PLACEMENT_ITEMS.entries()) {
      await vi.waitFor(() => expect(document.querySelector('.screen-sub')?.textContent).toContain(`Question ${index + 1}`));
      const input = document.getElementById('assess-input') as HTMLInputElement;
      const submit = document.getElementById('assess-submit') as HTMLButtonElement;
      expect(input).toBeTruthy();
      expect(submit.disabled).toBe(true);

      input.value = item.accepted[0];
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(submit.disabled).toBe(false);
      submit.click();
    }

    await vi.waitFor(() => expect(document.querySelector('.assess-score-value')?.textContent).toBe('100%'));
  });
});
