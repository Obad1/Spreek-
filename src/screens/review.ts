// src/screens/review.ts — §2.2 Review screen + §3.6 retention schedule
// Due now count, suggested 5–10 minute queue, skill tags, no due = next date

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { esc } from '../types';
import { buildReviewQueue, suggestReviewPlan, reviewRecommendation, skillStatusLabel } from '../learning/review';
import { getDueMastery } from '../learning/lesson-engine';
import type { SkillMastery } from '../types';

export function renderReviewScreen(router: Router): void {
  // Load masteries (in production, from IndexedDB; here use stored or empty)
  const storedMasteries = loadMasteries();
  const queue = buildReviewQueue(storedMasteries);
  const plan = suggestReviewPlan(queue, 10);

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
          <p class="review-sub">${dueCount > 0 ? 'Suggested 5–10 minute queue.' : (nextReview ? `Next review: ${new Date(nextReview).toLocaleDateString()}.` : 'Start with 00A-A to build your review queue.')}</p>
        </div>
      </div>

      ${plan.length > 0 ? `
        <div class="review-queue" role="region" aria-label="Review queue">
          <h2>Suggested queue</h2>
          ${plan.map((item, i) => `
            <div class="review-item" data-skill="${esc(item.skillId)}">
              <span class="review-num">${i + 1}</span>
              <div class="review-info">
                <h4>${esc(item.skillId)}</h4>
                <p>${skillStatusLabel(item.mastery)} · ${reviewRecommendation(item.mastery, now)}</p>
              </div>
              <button class="btn btn-primary btn-small review-practice" data-skill="${esc(item.skillId)}">Practise</button>
            </div>
          `).join('')}
          <button class="btn btn-outline btn-block" id="review-complete">I'm done reviewing</button>
        </div>
      ` : `
        <div class="review-empty">
          <p>No reviews due at the moment.</p>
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
        announce(`Practising ${skillId}.`);
        // In production, route to a practice session for this skill
        router.navigate('today');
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

// Load masteries from sessionStorage stub; in production read from IndexedDB
function loadMasteries(): SkillMastery[] {
  try {
    const raw = sessionStorage.getItem('spreek_masteries');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as SkillMastery[];
    }
  } catch {
    // ignore corrupt storage
  }
  return [];
}
