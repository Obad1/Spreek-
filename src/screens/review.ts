import { getReviewTask } from '../content/review-tasks';
import { MILK_NEXT_DAY_TASK } from '../content/first-food';
// src/screens/review.ts — §2.2 Review screen + §3.6 retention schedule
// Due now count, suggested 5–10 minute queue, skill tags, no due = next date

import { activeProfileId } from '../data/profile';
import { getAll } from '../data/storage';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { esc } from '../types';
import { buildReviewQueue, suggestReviewPlan, reviewRecommendation, skillStatusLabel, DAILY_REVIEW_LIMIT, ReviewAttempt, reviewsCompletedToday } from '../learning/review';
import { gradeTask, recordWrittenPractice } from '../learning/lesson-engine';
import type { SkillMastery } from '../types';

export async function renderReviewScreen(router: Router): Promise<void> {
  const route = router.state;
  const profileId = activeProfileId();
  updateMainContent('<p role="status">Loading review…</p>');
  let storedMasteries: SkillMastery[];
  let allowance: number;
  try {
    const [rows, attempts] = await Promise.all([
      getAll<SkillMastery & { profileId: string }>('mastery'),
      getAll<ReviewAttempt>('attempts'),
    ]);
    allowance = Math.max(0, DAILY_REVIEW_LIMIT - reviewsCompletedToday(attempts, profileId));
    storedMasteries = rows.filter((row) => row.profileId === profileId && getReviewTask(row.skillId));
  } catch {
    if (router.state === route && activeProfileId() === profileId) updateMainContent('<p role="alert">Review could not load. Open Review to retry.</p>');
    return;
  }
  if (router.state !== route || activeProfileId() !== profileId) return;
  const queue = buildReviewQueue(storedMasteries);
  const plan = suggestReviewPlan(queue, allowance);

  if (route.mode === 'first-session' && allowance > 0) {
    const item = queue.find(entry => entry.skillId === MILK_NEXT_DAY_TASK.id);
    if (item) {
      renderPractice(router, profileId, item.skillId, item.mastery);
      return;
    }
  }
  const now = Date.now();
  const dueCount = queue.length;

  // Next review date if nothing due
  const allMasteries = storedMasteries;
  const nextReview = allMasteries.length > 0
    ? Math.min(...allMasteries.map((m) => m.nextReview))
    : null;

  updateMainContent(`
    <section class="screen review-screen" aria-labelledby="review-title">
      <header class="screen-header">
        <h1 id="review-title">Review</h1>
        <p class="screen-sub">Practise words and skills ready for review.</p>
      </header>

      <div class="review-summary">
        <div class="review-card">
          <h3>${dueCount} item${dueCount === 1 ? '' : 's'} due now</h3>
          <p class="review-sub">${dueCount > 0 ? (allowance > 0 ? `Aim for 8 minutes. ${allowance} review slots left today.` : 'Daily review limit reached. The remaining items will be here tomorrow.') : (nextReview ? `Next review: ${new Date(nextReview).toLocaleDateString()}.` : 'Practise a lesson to build your review queue.')}</p>
        </div>
      </div>

      ${plan.length > 0 ? `
        <div class="review-queue" role="region" aria-label="Review queue">
          <h2>Suggested queue</h2>
          ${plan.map((item, i) => `
            <div class="review-item" data-skill="${esc(item.skillId)}">
              <span class="review-num">${i + 1}</span>
              <div class="review-info">
                <h4>${esc(item.mastery.name)}</h4>
                <p>${skillStatusLabel(item.mastery)} · ${reviewRecommendation(item.mastery, now)}</p>
              </div>
              <button class="btn btn-primary btn-small review-practice" data-skill="${esc(item.skillId)}">Practise</button>
            </div>
          `).join('')}
          <button class="btn btn-outline btn-block" id="review-complete">I'm done reviewing</button>
        </div>
      ` : `
        <div class="review-empty">
          <p>${dueCount ? 'Review again tomorrow.' : 'No reviews due at the moment.'}</p>
          <button class="btn btn-primary" id="btn-back-review">Back to Today</button>
        </div>
      `}
    </section>
  `);

  // Wire up practice buttons — navigate to lesson or game
  document.querySelectorAll<HTMLElement>('.review-practice').forEach((btn) => {
    btn.addEventListener('click', () => {
      const skillId = btn.getAttribute('data-skill');
      if (skillId) {
        renderPractice(router, profileId, skillId, plan.find((item) => item.skillId === skillId)?.mastery);
      }
    });
  });

  document.getElementById('review-complete')?.addEventListener('click', () => {
    announce('Review queue completed.');
    router.navigate('today');
  });

  document.getElementById('btn-back-review')?.addEventListener('click', () => {
    router.navigate('today');
  });
}

function renderPractice(router: Router, profileId: string, taskId: string, mastery?: SkillMastery): void {
  const entry = getReviewTask(taskId);
  if (!entry) {
    announce('This item belongs to an older course version and is unavailable for practice.');
    return;
  }
  const { lesson, task } = entry;

  const needsSupport = (mastery?.consecutiveMisses ?? 0) >= 3;
  const foodBread = task.id === '00D-A-5';
  const foodRequest = task.id === '00D-A-6';
  const prompt = needsSupport ? `Try the short form: ${task.model}`
    : foodBread ? 'At a market stall, write the Dutch word for bread.'
    : foodRequest ? 'At a café, ask for some water politely.' : task.prompt;
  const example = task.id === MILK_NEXT_DAY_TASK.id ? 'Een glas water, graag.' : foodBread ? 'Ik koop brood.' : foodRequest ? 'Mag ik wat melk?' : task.model;
  updateMainContent(`
    <section class="screen"><h1>Review practice</h1>
      ${needsSupport ? `<p lang="nl">Example: ${esc(example)}</p>` : ''}
      <form id="review-answer"><label>${esc(prompt)} <input required autocomplete="off"></label>
      <button class="btn btn-primary">Check answer</button></form>
      <p id="review-feedback" role="status"></p>
      <button class="btn btn-outline" id="review-return">Back to review</button>
      ${router.state.mode === 'first-session' ? '<button type="button" class="btn btn-outline" data-screen="walkthrough">Back to your first session</button>' : ''}
    </section>
  `);
  const form = document.querySelector<HTMLFormElement>('#review-answer')!;
  const feedback = document.getElementById('review-feedback')!;
  const attemptId = crypto.randomUUID();
  form.onsubmit = async (event) => {
    event.preventDefault();
    const input = form.querySelector('input')!;
    const button = form.querySelector('button')!;
    button.disabled = input.disabled = true;
    const answer = input.value;
    const result = gradeTask(task, answer, needsSupport);
    try {
      await recordWrittenPractice(profileId, lesson, task, attemptId, result.outcome, answer, 'review');
      feedback.textContent = result.outcome === 'miss' ? `Review again tomorrow. Example: ${task.model}` : result.outcome === 'assisted' ? 'Correct with help. Try independently at the next review.' : 'Correct. Your next review has been scheduled.';
    } catch {
      button.disabled = input.disabled = false;
      feedback.textContent = 'Could not save this review. Try again.';
    }
  };
  document.getElementById('review-return')?.addEventListener('click', () => router.navigate('review'));
}
