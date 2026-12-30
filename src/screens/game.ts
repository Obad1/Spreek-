// src/screens/game.ts — Game screen stub

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';

export function renderGameScreen(
  gameId: string,
  router: Router,
  state: any
): void {
  updateMainContent(`
    <section class="screen game-screen" aria-labelledby="game-title">
      <header class="screen-header">
        <h1 id="game-title">${gameId}</h1>
        <p class="screen-sub">Game coming soon.</p>
      </header>
      <div class="card">
        <p>The ${gameId} game engine is implemented in <code>src/games/</code>.</p>
        <button class="btn btn-primary" id="btn-back-games">Back to Games</button>
      </div>
    </section>
  `);

  document.getElementById('btn-back-games')?.addEventListener('click', () => {
    router.navigate('games');
  });
}
