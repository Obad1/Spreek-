// src/screens/learn.ts — §2.2 Learn screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderLearn(router: Router): void {
  updateMainContent(`
    <section class="screen learn-screen" aria-labelledby="learn-title">
      <header class="screen-header">
        <h1 id="learn-title">Learn</h1>
        <p class="screen-sub">Choose your level and chapter.</p>
      </header>

      <div class="level-tabs" role="tablist" aria-label="CEFR levels">
        <button class="tab tab-active" role="tab" aria-selected="true">Pre-A1</button>
        <button class="tab" role="tab" aria-selected="false">A1</button>
        <button class="tab" role="tab" aria-selected="false">A2</button>
        <button class="tab" role="tab" aria-selected="false">B1</button>
        <button class="tab" role="tab" aria-selected="false">B2</button>
        <button class="tab" role="tab" aria-selected="false">C1</button>
        <button class="tab" role="tab" aria-selected="false">C2</button>
      </div>

      <div class="chapter-list" aria-label="Chapters">
        <article class="chapter-card" role="region" aria-label="Chapter 00A — Hear and repeat">
          <div class="chapter-info">
            <span class="chapter-id">00A</span>
            <h2>Hear and repeat</h2>
            <p class="chapter-goal">Separate syllables, greetings, basic Dutch vowel contrasts</p>
          </div>
          <div class="chapter-meta">
            <span class="chip level-tag">Pre-A1</span>
            <span class="chip game-tag">Audio choice</span>
          </div>
          <button class="btn btn-primary btn-block" id="btn-start-00a">Start</button>
        </article>

        <article class="chapter-card locked" role="region" aria-label="Chapter 00B — Letters and numbers (locked)">
          <div class="chapter-info">
            <span class="chapter-id">00B</span>
            <h2>Letters and numbers</h2>
            <p class="chapter-goal">Spell your name and understand digits in short groups</p>
          </div>
          <div class="chapter-meta">
            <span class="chip level-tag">Pre-A1</span>
          </div>
          <button class="btn btn-outline btn-block" disabled>Unlock after 00A</button>
        </article>
      </div>
    </section>
  `);

  document.getElementById('btn-start-00a')?.addEventListener('click', () => {
    router.navigate('lesson', { lessonId: '00A-A' });
  });
}
