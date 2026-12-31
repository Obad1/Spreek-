// src/screens/today.ts — §2.2 Today screen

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
          <p>Resume your last lesson or start the next one.</p>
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
          <p>Practise words and skills ready for review.</p>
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
  document.getElementById('btn-continue')?.addEventListener('click', () => {
    router.navigate('learn');
  });
  document.getElementById('btn-review')?.addEventListener('click', () => {
    router.navigate('review');
  });
  document.getElementById('btn-explore')?.addEventListener('click', () => {
    router.navigate('explore');
  });
}
