// src/screens/explore.ts — Explore / World map screen

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';


export function renderExploreScreen(router: Router): void {
  updateMainContent(`
    <section class="screen explore-screen" aria-labelledby="explore-title">
      <header class="screen-header">
        <h1 id="explore-title">Explore</h1>
        <p class="screen-sub">Practise Dutch in the town.</p>
      </header>

      <section class="explore-map" aria-labelledby="town-map-title">
        <h2 id="town-map-title">Choose where to go</h2>
        <button type="button" class="btn btn-outline" id="explore-city">Follow directions in City Explorer</button>
        <div class="town-map">
          <img class="town-map-art" src="/assets/game-covers/market-basket.webp" alt="" width="640" height="360">
          <button class="town-stop" id="loc-bakery" aria-describedby="task-bakery"><strong>Bakery</strong><span id="task-bakery">Order bread</span></button>
          <button class="town-stop" id="loc-station" aria-describedby="task-station"><strong>Station</strong><span id="task-station">Find your train</span></button>
          <button class="town-stop" id="loc-supermarket" aria-describedby="task-market"><strong>Market</strong><span id="task-market">Fill a basket</span></button>
          <button class="town-stop" id="loc-hospital" aria-describedby="task-hospital"><strong>Clinic</strong><span id="task-hospital">Book a visit</span></button>
        </div>
      </section>

      <article class="card explore-activities">
        <h2>Crossword</h2>
        <p>Start with picture clues from the market.</p>
        <button class="btn btn-primary" id="explore-crossword">Play Crossword</button>
        <button class="btn btn-outline" id="explore-games">All games</button>
        <button class="btn btn-outline" id="explore-conversations">Conversations</button>
      </article>
      <div class="explore-missions" role="region" aria-label="Missions">
        <h2>Missions</h2>
        <div class="mission-list">
          <div class="mission-card">
            <h3>First Words</h3>
            <p>Learn water, milk, bread, and fish.</p>
            <button class="btn btn-primary" id="mission-first-words">Start</button>
          </div>
          <div class="mission-card">
            <h3>Introductions</h3>
            <p>Give your name and ask for theirs.</p>
            <button class="btn btn-primary" id="mission-introductions">Start</button>
          </div>
        </div>
      </div>
    </section>
  `);

  document.getElementById('explore-crossword')?.addEventListener('click', () => router.navigate('game', { gameId: 'crossword' }));
  document.getElementById('explore-city')?.addEventListener('click', () => router.navigate('game', { gameId: 'city-explorer', versionId: 'mission-2' }));
  document.getElementById('explore-games')?.addEventListener('click', () => router.navigate('games'));
  document.getElementById('explore-conversations')?.addEventListener('click', () => router.navigate('conversations'));
  document.querySelectorAll('[id^="loc-"]').forEach((el) => {
    el.addEventListener('click', () => {
      const loc = el.id.replace('loc-', '');
      if (loc === 'hospital') router.navigate('game', { gameId: 'service-desk', convId: 'conv-hospital' });
      if (loc === 'station') router.navigate('game', { gameId: 'railway' });
      if (loc === 'supermarket') router.navigate('game', { gameId: 'market-basket' });
      if (loc === 'bakery') router.navigate('game', { gameId: 'service-desk', convId: 'conv-bakery' });
    });
  });
  document.querySelectorAll('[id^="mission-"]').forEach((el) => {
    el.addEventListener('click', () => {
      const mission = el.id.replace('mission-', '');
      router.navigate('lesson', { lessonId: mission === 'first-words' ? '00D-A' : '01-A' });
    });
  });
}
