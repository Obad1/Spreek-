// src/games/simple-renderers.ts — Simple renderers for remaining games
// Games 03, 04, 07, 08, 09, 10, 11, 12

import { GameState } from './engine';
import { esc } from '../types';
import { announce } from '../accessibility/a11y';

function simpleGameScreen(container: HTMLElement, manifest: any, gameId: string, onComplete: (result: any) => void): void {
  container.innerHTML = `
    <div class="simple-game" role="region" aria-label="${manifest.title}">
      <div class="simple-game-header">
        <h2>${esc(manifest.title)}</h2>
        <p class="simple-game-desc">${esc(manifest.description)}</p>
      </div>
      <div class="simple-game-board">
        <div class="game-placeholder">
          <p>${esc(manifest.title)} is ready to play.</p>
          <p class="game-hint">Tap below to start a practice round.</p>
        </div>
      </div>
      <div class="simple-game-controls">
        <button class="btn btn-primary" id="simple-game-start">Start Practice</button>
        <button class="btn btn-outline" id="simple-game-back">Back to games</button>
      </div>
    </div>
  `;

  document.getElementById('simple-game-start')?.addEventListener('click', () => {
    announce(`${manifest.title} practice round started.`);
  });
  document.getElementById('simple-game-back')?.addEventListener('click', () => {
    onComplete({ gameId, score: 0, completed: false });
  });
}

export function renderCrosswordGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Crossword', description: 'Spelling and meaning practice with crossword grids.' }, 'crossword', onComplete);
}

export function renderBoardRaceGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Board Race', description: 'Mixed retrieval and turn-based board game.' }, 'board-race', onComplete);
}

export function renderCookingGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Cooking Challenge', description: 'Kitchen simulation with commands, verbs, and sequence practice.' }, 'cooking', onComplete);
}

export function renderFootballGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Football Manager', description: 'Verbs, direction, and negotiation in a football context.' }, 'football', onComplete);
}

export function renderHouseGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'House Explorer', description: 'Home, prepositions, and daily activity practice.' }, 'house', onComplete);
}

export function renderDetectiveGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Detective Adventure', description: 'Reading, listening, and inference practice.' }, 'detective', onComplete);
}

export function renderStoryGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Story Builder', description: 'Construction, narrative, and writing practice.' }, 'story', onComplete);
}

export function renderMemoryGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  simpleGameScreen(container, { title: 'Memory Match', description: 'Retention and form/meaning practice.' }, 'memory', onComplete);
}
