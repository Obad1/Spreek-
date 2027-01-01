// src/screens/game.ts — Game screen with actual game rendering

import { Router } from '../router';
import { updateMainContent } from '../ui/shell';
import { announce } from '../accessibility/a11y';
import { esc } from '../types';
import { mountGameTutorial } from '../games/game-tutorial';
import { GAME_TRANSFERS, openGameTransfer } from '../games/game-transfer';
import { renderRailwayGame } from '../games/railway-renderer';
import { renderClaimSquareGame } from '../games/claim-square-renderer';
import { renderCityExplorerGame } from '../games/city-explorer-renderer';
import { renderCrosswordGame } from '../games/crossword-renderer';
import { renderBoardRaceGame } from '../games/board-race-renderer';
import { renderMarketBasketGame } from '../games/market-basket-renderer';
import { renderServiceDeskGame } from '../games/service-desk';
import { renderCookingGame } from '../games/cooking-renderer';
import { renderFootballGame } from '../games/football-renderer';
import { renderHouseGame } from '../games/house-renderer';
import { renderDetectiveGame } from '../games/detective-renderer';
import { renderStoryGame } from '../games/story-renderer';
import { renderMemoryGame } from '../games/memory-renderer';
import { CLAIM_SQUARE_MANIFEST, createClaimSquareState } from '../games/claim-square';
import { CONVERSATION_SCENARIOS, SERVICE_DESK_MANIFEST, createServiceDeskState } from '../games/service-desk';
import { CITY_MISSIONS, CITY_EXPLORER_MANIFEST, createCityExplorerState } from '../games/city-explorer';
import { MARKET_BASKET_MANIFEST, createMarketState, MARKET_SCENARIOS } from '../games/market-basket';
import { RAILWAY_MANIFEST, createRailwayState } from '../games/railway';
import { CROSSWORD_MANIFEST, CROSSWORD_VARIANTS, createCrosswordState } from '../games/crossword';
import { BOARD_RACE_MANIFEST, createBoardRaceState } from '../games/board-race';
import { COOKING_RECIPES, COOKING_MANIFEST, createCookingState } from '../games/cooking';
import { FOOTBALL_MANIFEST, createFootballState } from '../games/football';
import { HOUSE_MANIFEST, createHouseState } from '../games/house';
import { DETECTIVE_CASES, DETECTIVE_MANIFEST, createDetectiveState } from '../games/detective';
import { STORY_MANIFEST, createStoryState } from '../games/story';
import { MEMORY_MANIFEST, createMemoryState } from '../games/memory';

const GAME_MANIFESTS: Record<string, any> = {
  'claim-square': CLAIM_SQUARE_MANIFEST,
  'service-desk': SERVICE_DESK_MANIFEST,
  'city-explorer': CITY_EXPLORER_MANIFEST,
  'market-basket': MARKET_BASKET_MANIFEST,
  'railway': RAILWAY_MANIFEST,
  'crossword': CROSSWORD_MANIFEST,
  'board-race': BOARD_RACE_MANIFEST,
  'cooking': COOKING_MANIFEST,
  'football': FOOTBALL_MANIFEST,
  'house': HOUSE_MANIFEST,
  'detective': DETECTIVE_MANIFEST,
  'story': STORY_MANIFEST,
  'memory': MEMORY_MANIFEST,
};

const GAME_STATE_CREATORS: Record<string, any> = {
  'claim-square': createClaimSquareState,
  'service-desk': createServiceDeskState,
  'city-explorer': createCityExplorerState,
  'market-basket': createMarketState,
  'railway': createRailwayState,
  'crossword': createCrosswordState,
  'board-race': createBoardRaceState,
  'cooking': createCookingState,
  'football': createFootballState,
  'house': createHouseState,
  'detective': createDetectiveState,
  'story': createStoryState,
  'memory': createMemoryState,
};

const GAME_RENDERERS: Record<string, (container: HTMLElement, state: any, onComplete: (result: any) => void) => void> = {
  'railway': renderRailwayGame,
  'claim-square': renderClaimSquareGame,
  'city-explorer': renderCityExplorerGame,
  'crossword': renderCrosswordGame,
  'market-basket': renderMarketBasketGame,
  'service-desk': renderServiceDeskGame,
  'board-race': renderBoardRaceGame,
  'cooking': renderCookingGame,
  'football': renderFootballGame,
  'house': renderHouseGame,
  'detective': renderDetectiveGame,
  'story': renderStoryGame,
  'memory': renderMemoryGame,
};

export function renderGameScreen(
  gameId: string,
  router: Router,
  state: any
): void {
  const manifest = GAME_MANIFESTS[gameId];
  const createState = GAME_STATE_CREATORS[gameId];
  const renderer = GAME_RENDERERS[gameId];

  if (!Object.hasOwn(GAME_MANIFESTS, gameId) || !Object.hasOwn(GAME_STATE_CREATORS, gameId) || !manifest || !createState) {
    updateMainContent(`
      <section class="screen game-screen" aria-labelledby="game-title">
        <header class="screen-header">
          <h1 id="game-title">Game unavailable</h1>
          <p class="screen-sub">Choose a game from the catalogue.</p>
        </header>
        <div class="card">
          <button class="btn btn-primary" id="btn-back-games">Back to games</button>
        </div>
      </section>
    `);
    document.getElementById('btn-back-games')?.addEventListener('click', () => {
      router.navigate('games');
    });
    return;
  }

  if (gameId === 'crossword' && state.mode !== 'daily' && state.versionId &&
      !CROSSWORD_VARIANTS.some((variant) => variant.id === state.versionId)) {
    updateMainContent(`
      <section class="screen" aria-labelledby="puzzle-unavailable">
        <h1 id="puzzle-unavailable">This puzzle is unavailable</h1>
        <button type="button" class="btn btn-primary" id="open-default-crossword">Open the first-food Crossword</button>
        <button type="button" class="btn btn-outline" data-screen="games">Back to games</button>
      </section>`);
    document.getElementById('open-default-crossword')?.addEventListener('click', () => {
      router.navigate('game', { gameId, mode: state.mode });
    });
    return;
  }

  const gameState = (() => {
    switch (gameId) {
      case 'claim-square':
        return createClaimSquareState('A1', state.mode === 'standard' ? 'standard' : 'easy');
      case 'service-desk':
        return createServiceDeskState(state.convId || 'conv-hospital');
      case 'city-explorer':
        return createCityExplorerState(Math.max(0, CITY_MISSIONS.findIndex(mission => mission.scenarioId === state.versionId)));
      case 'market-basket':
        return createMarketState(MARKET_SCENARIOS.find((scenario) => scenario.id === state.versionId) ?? MARKET_SCENARIOS[0]);
      case 'railway': {
        const railway = createRailwayState('A1', state.mode === 'long' || state.mode === 'rival' ? 30 : 10);
        railway.boardSlots.rival = state.mode === 'rival';
        return railway;
      }
      case 'crossword':
        return createCrosswordState(state.versionId, state.mode);
      case 'board-race': {
        const race = createBoardRaceState();
        race.boardSlots.passAndPlay = state.mode === 'local';
        return race;
      }
      case 'cooking':
        return createCookingState(state.versionId);
      case 'football':
        return createFootballState();
      case 'house':
        return createHouseState();
      case 'detective':
        return createDetectiveState(state.versionId);
      case 'story':
        return createStoryState();
      case 'memory':
        return createMemoryState();
      default:
        throw new Error(`Unknown game: ${gameId}`);
    }
  })();

  const variants: Record<string, { label: string; choices: { id: string; label: string }[] }> = {
    cooking: { label: 'Recipe', choices: COOKING_RECIPES.map(recipe => ({ id: recipe.recipeId, label: recipe.title })) },
    detective: { label: 'Case', choices: DETECTIVE_CASES.map(item => ({ id: item.caseId, label: item.title })) },
    'city-explorer': { label: 'Mission', choices: CITY_MISSIONS.map(mission => ({ id: mission.scenarioId, label: mission.goal })) },
    'service-desk': { label: 'Conversation', choices: Object.values(CONVERSATION_SCENARIOS).filter(scenario => !scenario.heldBack).map(scenario => ({ id: scenario.id, label: scenario.title })) },
  };
  const choice = variants[gameId];
  const variantId = gameId === 'service-desk' ? gameState.boardSlots.scenario.id : state.versionId;

  if (renderer) {
    updateMainContent(`
      <section class="screen game-screen" data-game="${esc(gameId)}" aria-labelledby="game-title">
        <header class="screen-header game-scene-header">
          <div class="game-card-cover game-scene-cover" aria-hidden="true"></div>
          <h1 id="game-title">${manifest.title}</h1>
          <p class="screen-sub">${manifest.description}</p>
        </header>
        <details class="card">
          <summary>How to play</summary>
          <ol>${manifest.howToPlaySteps.map((step: string) => `<li>${esc(step)}</li>`).join('')}</ol>
          <div id="game-tutorial"></div>
        </details>
        ${gameId === 'crossword' ? `<label>Choose a puzzle <select id="crossword-variant" ${gameState.boardSlots.mode === 'daily' ? 'disabled' : ''}>
          ${CROSSWORD_VARIANTS.map((variant) => `<option value="${esc(variant.id)}" ${variant.id === gameState.boardSlots.variantId ? 'selected' : ''}>${esc(variant.id === 'crossword-first-food-pictures' ? 'First foods · picture clues' : variant.title ? `${variant.level} · ${variant.title}` : variant.level)}</option>`).join('')}
        </select></label>
          <label>Practice mode <select id="crossword-mode">
            <option value="guided">Guided</option>
            <option value="independent" ${gameState.boardSlots.mode === 'independent' ? 'selected' : ''}>Independent</option>
            <option value="daily" ${gameState.boardSlots.mode === 'daily' ? 'selected' : ''}>Daily first foods</option>
          </select></label>` : ''}
        ${gameId === 'railway' ? `<button type="button" class="btn btn-outline" id="toggle-game-mode">${state.mode === 'long' || state.mode === 'rival' ? 'Try the 10-stop route' : 'Try the 30-stop route'}</button><button type="button" class="btn btn-outline" id="rail-toggle-rival">${state.mode === 'rival' ? 'Play solo' : 'Race a rival train'}</button>` : ''}
        ${gameId === 'claim-square' ? `<button type="button" class="btn btn-outline" id="toggle-game-mode">${state.mode === 'standard' ? 'Play the easy opponent' : 'Play the standard opponent'}</button>` : ''}
        ${gameId === 'market-basket' ? `<label>Choose an order <select id="market-variant">
          ${MARKET_SCENARIOS.map((scenario) => `<option value="${esc(scenario.id)}" ${scenario.id === gameState.boardSlots.scenario.id ? 'selected' : ''}>${esc(scenario.orderText)}</option>`).join('')}
        </select></label>` : ''}
        ${choice ? `<label>${esc(choice.label)} <select id="game-scenario">
          ${choice.choices.map(item => `<option value="${esc(item.id)}" ${item.id === variantId ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}
        </select></label>` : ''}
        ${gameId === 'board-race' ? `<button type="button" class="btn btn-outline" id="race-toggle-mode">${state.mode === 'local' ? 'Play the computer' : 'Pass and play'}</button>` : ''}
        <div class="game-container" id="game-container"></div>
        ${['railway', 'crossword', 'market-basket', 'city-explorer', 'board-race', 'memory'].includes(gameId) ? '' : '<div class="game-controls"><button class="btn btn-outline" id="game-shell-back">Back to games</button></div>'}
      </section>
    `);
    mountGameTutorial(document.getElementById('game-tutorial')!, gameId);
    document.querySelector<HTMLSelectElement>('#crossword-variant')?.addEventListener('change', (event) => {
      router.navigate('game', { gameId, versionId: (event.target as HTMLSelectElement).value, mode: state.mode });
    });
    document.querySelector<HTMLSelectElement>('#crossword-mode')?.addEventListener('change', (event) => {
      router.navigate('game', { gameId, versionId: state.versionId, mode: (event.target as HTMLSelectElement).value });
    });
    document.querySelector<HTMLSelectElement>('#market-variant')?.addEventListener('change', (event) => {
      router.navigate('game', { gameId, versionId: (event.target as HTMLSelectElement).value });
    });
    document.getElementById('rail-toggle-rival')?.addEventListener('click', () => {
      router.navigate('game', { gameId, mode: state.mode === 'rival' ? 'long' : 'rival' });
    });
    document.getElementById('toggle-game-mode')?.addEventListener('click', () => {
      const mode = gameId === 'railway' ? (state.mode === 'long' || state.mode === 'rival' ? 'short' : 'long')
        : (state.mode === 'standard' ? 'easy' : 'standard');
      router.navigate('game', { gameId, mode });
    });
    document.querySelector<HTMLSelectElement>('#game-scenario')?.addEventListener('change', event => {
      const id = (event.target as HTMLSelectElement).value;
      router.navigate('game', gameId === 'service-desk' ? { gameId, convId: id } : { gameId, versionId: id });
    });
    document.getElementById('race-toggle-mode')?.addEventListener('click', () => {
      router.navigate('game', { gameId, mode: state.mode === 'local' ? undefined : 'local' });
    });
    const container = document.getElementById('game-container')!;
    renderer(container, gameState, (result: { completed?: boolean } | undefined) => {
      if (!container.isConnected) return;
      const transfer = GAME_TRANSFERS[gameId];
      if (result?.completed && transfer) {
        const shellBack = document.getElementById('game-shell-back');
        if (shellBack) shellBack.hidden = true;
        openGameTransfer(container, gameId, transfer, () => router.navigate('games'));
      } else {
        router.navigate('games');
      }
    });
    document.getElementById('game-shell-back')?.addEventListener('click', () => {
      router.navigate('games');
    });
    return;
  }

  // Fallback generic renderer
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
