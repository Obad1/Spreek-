import { getReviewTask } from '../content/review-tasks';
// src/screens/today.ts — §2.2 Today screen

import { activeProfileId, profileKey } from '../data/profile';
import { getAll } from '../data/storage';
import { LESSONS, getLessonIds } from '../content/lessons';
import { getNextLesson } from '../learning/course-graph';
import { buildReviewQueue, DAILY_REVIEW_LIMIT } from '../learning/review';
import type { SkillMastery } from '../types';
import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderToday(router: Router): void {
  updateMainContent(`
    <section class="screen today-screen" aria-labelledby="today-title">
      <header class="screen-header today-illustration">
        <img src="/assets/game-covers/market-basket.webp" alt="" width="640" height="360">
        <h1 id="today-title">Today</h1>
        <p class="screen-sub">Pick up where you left off.</p>
      </header>

      <button type="button" class="btn btn-outline" data-screen="walkthrough">First-session walkthrough</button>
      <details class="card">
        <summary>How Spreek works</summary>
        <ol>
          <li>Open Learn for your first Dutch lesson. Assessment is optional.</li>
          <li>Listen, try an answer and replay your voice if you choose to record.</li>
          <li>Use the words in Crossword, save useful words in Vocabulary and return for Review.</li>
        </ol>
      </details>
      <div class="today-grid">
        <article class="card continue-card" role="region" aria-label="Continue learning">
          <h2>Continue learning</h2>
          <p id="today-next-lesson">Resume your last lesson or start the next one.</p>
          <button class="btn btn-outline" id="btn-first-food">Start with first food words</button>
          <button class="btn btn-primary btn-block" id="btn-continue">Continue</button>
        </article>

        <article class="card">
          <h2>Crossword</h2>
          <p>Solve Dutch clues and practise ordering at the counter.</p>
          <button class="btn btn-primary" id="btn-crossword">Play Crossword</button>
        </article>
        <article class="card review-card" role="region" aria-label="Review due items">
          <h2>Review due</h2>
          <p id="today-review-count">Practise words and skills ready for review.</p>
          <button class="btn btn-outline btn-block" id="btn-review">Start review</button>
        </article>

        <article class="card explore-card" role="region" aria-label="Explore the world">
          <h2>Explore</h2>
          <p>Visit the town and practise in context.</p>
          <button class="btn btn-outline btn-block" id="btn-explore">Go to Explore</button>
        </article>
      </div>
    </section>
  `);

  document.getElementById('btn-first-food')?.addEventListener('click', () => router.navigate('lesson', { lessonId: '00D-A' }));
  document.getElementById('btn-crossword')?.addEventListener('click', () => router.navigate('game', { gameId: 'crossword' }));
  const continueButton = document.querySelector<HTMLButtonElement>('#btn-continue')!;
  let nextLesson: string | null = null;
  continueButton.onclick = () => nextLesson ? router.navigate('lesson', { lessonId: nextLesson }) : router.navigate('learn');
  const profile = activeProfileId();
  const lessonText = document.getElementById('today-next-lesson')!;
  const reviewCount = document.getElementById('today-review-count')!;
  void Promise.all([
    getAll<{ profileId?: string; lessonId?: string; status: string }>('preferences'),
    getAll<SkillMastery & { profileId: string }>('mastery'),
  ]).then(([preferences, mastery]) => {
    if (!continueButton.isConnected || activeProfileId() !== profile) return;
    const count = buildReviewQueue(mastery.filter((item) => item.profileId === profile && getReviewTask(item.skillId))).length;
    reviewCount.textContent = `${count} item${count === 1 ? '' : 's'} ready to review.`;
    const complete = new Set(preferences.filter((item) =>
      item.profileId === profile && item.status === 'completed' && item.lessonId &&
      Object.hasOwn(LESSONS, item.lessonId) && LESSONS[item.lessonId].reviewStatus !== 'draft').map((item) => item.lessonId!));
    let last: string | null = null;
    try { last = localStorage.getItem(profileKey('last-lesson')); } catch { /* Use the next course lesson. */ }
    if (last && Object.hasOwn(LESSONS, last) && LESSONS[last].reviewStatus !== 'draft' && !complete.has(last)) {
      nextLesson = last;
    } else if (count < DAILY_REVIEW_LIMIT) {
      nextLesson = getNextLesson(getLessonIds(), complete, new Map(Object.entries(LESSONS)));
    }
    if (nextLesson) lessonText.textContent = LESSONS[nextLesson].title;
    else if (count >= DAILY_REVIEW_LIMIT) lessonText.textContent = 'Review some due items before starting a new lesson.';
  }).catch(() => {
    if (reviewCount.isConnected) reviewCount.textContent = 'Could not load the review count.';
  });
  document.getElementById('btn-review')?.addEventListener('click', () => {
    router.navigate('review');
  });
  document.getElementById('btn-explore')?.addEventListener('click', () => {
    router.navigate('explore');
  });
}
