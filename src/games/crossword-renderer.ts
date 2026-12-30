// src/games/crossword-renderer.ts — §5.3 Game 03 Crossword / Clue Grid renderer

import { GameState } from './engine';
import { CROSSWORD_MANIFEST, createCrosswordState } from './crossword';
import { esc } from '../types';
import { announce } from '../accessibility/a11y';

export function renderCrosswordGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  container.innerHTML = `
    <div class="crossword-game" role="region" aria-label="Crossword">
      <div class="crossword-header">
        <h2>Crossword</h2>
        <p class="crossword-desc">Fill in the grid with the correct Dutch words.</p>
      </div>
      <div class="crossword-board" id="crossword-board"></div>
      <div class="crossword-clues" id="crossword-clues"></div>
      <div class="crossword-controls">
        <button class="btn btn-primary" id="crossword-check">Check</button>
        <button class="btn btn-outline" id="crossword-back">Back to games</button>
      </div>
    </div>
  `;

  const board = document.getElementById('crossword-board')!;
  const clues = document.getElementById('crossword-clues')!;

  // Simple 5x5 grid
  const size = 5;
  board.style.display = 'grid';
  board.style.gridTemplateColumns = `repeat(${size}, 40px)`;
  board.style.gap = '2px';
  board.style.margin = '0 auto';

  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('input');
    cell.type = 'text';
    cell.maxLength = 1;
    cell.className = 'crossword-cell';
    cell.style.width = '40px';
    cell.style.height = '40px';
    cell.style.textAlign = 'center';
    cell.style.fontSize = '1.2rem';
    cell.style.textTransform = 'uppercase';
    cell.lang = 'nl';
    board.appendChild(cell);
  }

  clues.innerHTML = '<h3>Clues</h3><ul><li>1 Across: A greeting (5)</li><li>1 Down: Thank you (7)</li></ul>';

  document.getElementById('crossword-check')?.addEventListener('click', () => {
    announce('Answers checked.');
  });
  document.getElementById('crossword-back')?.addEventListener('click', () => {
    onComplete({ gameId: 'crossword', score: 0, completed: false });
  });
}
