// src/screens/games.ts — Games screen listing all 13 games

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import {
  CLAIM_SQUARE_MANIFEST,
  SERVICE_DESK_MANIFEST,
  CITY_EXPLORER_MANIFEST,
  MARKET_BASKET_MANIFEST,
  RAILWAY_MANIFEST,
  CROSSWORD_MANIFEST,
  BOARD_RACE_MANIFEST,
  COOKING_MANIFEST,
  FOOTBALL_MANIFEST,
  HOUSE_MANIFEST,
  DETECTIVE_MANIFEST,
  STORY_MANIFEST,
  MEMORY_MANIFEST,
} from '../games/index';

export const ALL_GAMES = [
  { ...CROSSWORD_MANIFEST, id: 'crossword' },
  { ...RAILWAY_MANIFEST, id: 'railway' },
  { ...CLAIM_SQUARE_MANIFEST, id: 'claim-square' },
  { ...BOARD_RACE_MANIFEST, id: 'board-race' },
  { ...MARKET_BASKET_MANIFEST, id: 'market-basket' },
  { ...SERVICE_DESK_MANIFEST, id: 'service-desk' },
  { ...COOKING_MANIFEST, id: 'cooking' },
  { ...FOOTBALL_MANIFEST, id: 'football' },
  { ...HOUSE_MANIFEST, id: 'house' },
  { ...DETECTIVE_MANIFEST, id: 'detective' },
  { ...STORY_MANIFEST, id: 'story' },
  { ...MEMORY_MANIFEST, id: 'memory' },
  { ...CITY_EXPLORER_MANIFEST, id: 'city-explorer' },
];

const illustratedGames = new Set(['crossword', 'railway', 'market-basket', 'cooking']);

export function renderGamesScreen(router: Router): void {
  updateMainContent(`
    <section class="screen games-screen" aria-labelledby="games-title">
      <header class="screen-header">
        <h1 id="games-title">Games</h1>
        <p class="screen-sub">Practise Dutch through play.</p>
      </header>

      <div class="game-grid" role="region" aria-label="Available games">
        ${ALL_GAMES.map((g) => `
          <article class="game-card" data-game="${g.id}">
            ${illustratedGames.has(g.id) ? '<div class="game-card-cover" aria-hidden="true"></div>' : ''}
            <div class="game-card-info">
              <h2>${g.title}</h2>
              <p class="game-desc">${g.description}</p>
              <span class="chip level-tag">${g.levelModes.join(', ')}</span>
              <span class="chip duration-tag">${Math.round(g.estimatedDuration / 60)} min</span>
            </div>
            <button class="btn btn-primary btn-block" id="btn-start-${g.id}">Start</button>
          </article>
        `).join('')}
      </div>
    </section>
  `);

  ALL_GAMES.forEach((g) => {
    document.getElementById(`btn-start-${g.id}`)?.addEventListener('click', () => {
      router.navigate('game', { gameId: g.id });
    });
  });
}
