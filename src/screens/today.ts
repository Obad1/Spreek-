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
      <header class="world-hero today-hero">
        <div class="world-hero-copy">
          <h1 id="today-title">Today</h1>
          <h2>Continue learning</h2>
          <p id="today-next-lesson">Resume your last lesson or start the next one.</p>
          <div class="world-actions">
            <button class="btn btn-primary" id="btn-continue">Continue</button>
            <button class="btn world-secondary" id="btn-first-food">Start with first food words</button>
          </div>
          <button type="button" class="world-text-action" data-screen="walkthrough">First-session walkthrough</button>
        </div>
        <img class="world-hero-image" src="/assets/game-covers/market-basket.webp" alt="" width="640" height="360" fetchpriority="high">
      </header>

      <div class="today-grid">
        <article class="card today-stop">
          <div class="today-stop-picture today-picture-crossword" aria-hidden="true"></div>
          <div class="today-stop-copy">
            <h2>Crossword</h2>
            <p>Match pictures to words, then order at the counter.</p>
            <button class="btn btn-outline" id="btn-crossword">Play Crossword</button>
          </div>
        </article>
        <article class="card today-stop" role="region" aria-label="Review due items">
          <div class="today-stop-picture today-picture-review" aria-hidden="true"></div>
          <div class="today-stop-copy">
            <h2>Review due</h2>
            <p id="today-review-count">Practise words and skills ready for review.</p>
            <button class="btn btn-outline" id="btn-review">Start review</button>
          </div>
        </article>
        <article class="card today-stop" role="region" aria-label="Explore the world">
          <div class="today-stop-picture today-picture-explore" aria-hidden="true"></div>
          <div class="today-stop-copy">
            <h2>Explore</h2>
            <p>Drop by the bakery, the station, the market, or the clinic.</p>
            <button class="btn btn-outline" id="btn-explore">Go to Explore</button>
          </div>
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
