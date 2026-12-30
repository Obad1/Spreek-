// src/screens/game.ts — Game screen with actual game rendering

import { Router } from '../router';
import { updateMainContent, showToast, qwertyKeyboard } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { esc } from '../types';
import { CLAIM_SQUARE_MANIFEST, createClaimSquareState } from '../games/claim-square';
import { SERVICE_DESK_MANIFEST, createServiceDeskState } from '../games/service-desk';
import { CITY_EXPLORER_MANIFEST, createCityExplorerState } from '../games/city-explorer';
import { MARKET_BASKET_MANIFEST, createMarketState } from '../games/market-basket';
import { RAILWAY_MANIFEST, createRailwayState } from '../games/railway';

const GAME_MANIFESTS: Record<string, any> = {
  'claim-square': CLAIM_SQUARE_MANIFEST,
  'service-desk': SERVICE_DESK_MANIFEST,
  'city-explorer': CITY_EXPLORER_MANIFEST,
  'market-basket': MARKET_BASKET_MANIFEST,
  'railway': RAILWAY_MANIFEST,
};

const GAME_STATE_CREATORS: Record<string, any> = {
  'claim-square': createClaimSquareState,
  'service-desk': createServiceDeskState,
  'city-explorer': createCityExplorerState,
  'market-basket': createMarketState,
  'railway': createRailwayState,
};

export function renderGameScreen(
  gameId: string,
  router: Router,
  state: any
): void {
  const manifest = GAME_MANIFESTS[gameId];
  const createState = GAME_STATE_CREATORS[gameId];

  if (!manifest || !createState) {
    updateMainContent(`
      <section class="screen game-screen" aria-labelledby="game-title">
        <header class="screen-header">
          <h1 id="game-title">${gameId}</h1>
          <p class="screen-sub">Game not found.</p>
        </header>
        <div class="card">
          <button class="btn btn-primary" id="btn-back-games">Back to Games</button>
        </div>
      </section>
    `);
    document.getElementById('btn-back-games')?.addEventListener('click', () => {
      router.navigate('games');
    });
    return;
  }

  const gameState = createState();

  updateMainContent(`
    <section class="screen game-screen" aria-labelledby="game-title">
      <header class="screen-header">
        <h1 id="game-title">${manifest.title}</h1>
        <p class="screen-sub">${manifest.description}</p>
      </header>

      <div class="game-container">
        <div class="game-objective" role="region" aria-label="Game objective">
          <h2>Objective</h2>
          <ul>
            ${manifest.learningOutcomes.map((o: string) => `<li>${esc(o)}</li>`).join('')}
          </ul>
        </div>

        <div class="game-board" id="game-board">
          <p class="game-status">Game initialized. Phase: ${gameState.phase}</p>
        </div>

        <div class="game-controls">
          <button class="btn btn-primary" id="btn-next-turn">Next Turn</button>
          <button class="btn btn-outline" id="btn-back-game">Back to Games</button>
        </div>
      </div>
    </section>
  `);

  document.getElementById('btn-next-turn')?.addEventListener('click', () => {
    announce(`Turn ${gameState.turn + 1} started.`);
  });
  document.getElementById('btn-back-game')?.addEventListener('click', () => {
    router.navigate('games');
  });
}
