// src/games/crossword-renderer.ts — §5.3 Game 03 Crossword / Clue Grid renderer
// Renders validated crossword grid; validates schema before building (BUG-08)

import { GameState } from './engine';
import { CROSSWORD_VARIANTS, validateCrosswordGrid, CrosswordGrid } from './crossword';
import { esc } from '../types';
import { announce } from '../accessibility/a11y';

export function renderCrosswordGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const variantId = slots.variantId || 'crossword-a1-001';
  const variant = CROSSWORD_VARIANTS.find((v) => v.id === variantId);
  const grid = variant ? variant.grid : null;

  if (!grid) {
    container.innerHTML = `
      <div class="crossword-game" role="region" aria-label="Crossword">
        <h2>Crossword</h2>
        <p>Grid not available.</p>
        <button class="btn btn-outline" id="crossword-back">Back to games</button>
      </div>`;
    document.getElementById('crossword-back')?.addEventListener('click', () => {
      onComplete({ gameId: 'crossword', score: 0, completed: false });
    });
    return;
  }

  // BUG-08: validate schema before building grid
  const validation = validateCrosswordGrid(grid);
  if (!validation.valid) {
    container.innerHTML = `
      <div class="crossword-game" role="region" aria-label="Crossword">
        <h2>Crossword</h2>
        <p class="error">Grid validation failed: ${validation.errors.join(', ')}</p>
        <button class="btn btn-outline" id="crossword-back">Back to games</button>
      </div>`;
    document.getElementById('crossword-back')?.addEventListener('click', () => {
      onComplete({ gameId: 'crossword', score: 0, completed: false });
    });
    return;
  }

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
    </div>`;

  const board = document.getElementById('crossword-board') as HTMLElement;
  const cluesEl = document.getElementById('crossword-clues') as HTMLElement;

  board.style.display = 'grid';
  board.style.gridTemplateColumns = `repeat(${grid.width}, 44px)`;
  board.style.gap = '2px';
  board.style.margin = '0 auto';

  const cellMap = new Map<string, HTMLInputElement>();
  const answers = slots.answers || {};

  // Render cells
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells.find((c) => c.row === row && c.col === col);
      if (!cell || cell.blocked) {
        const blocker = document.createElement('div');
        blocker.className = 'crossword-cell blocked';
        blocker.style.width = '44px';
        blocker.style.height = '44px';
        board.appendChild(blocker);
        continue;
      }

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'crossword-cell';
      input.style.width = '44px';
      input.style.height = '44px';
      input.style.textAlign = 'center';
      input.style.fontSize = '1.2rem';
      input.style.textTransform = 'uppercase';
      input.lang = 'nl';
      input.placeholder = cell.number ? String(cell.number) : '';
      input.setAttribute('data-row', String(row));
      input.setAttribute('data-col', String(col));
      input.value = answers[`${row},${col}`] || '';
      board.appendChild(input);
      cellMap.set(`${row},${col}`, input);
    }
  }

  // Render clues
  const acrossClues = grid.clues.filter((c) => c.direction === 'across');
  const downClues = grid.clues.filter((c) => c.direction === 'down');

  let cluesHtml = '<h3>Clues</h3>';
  if (acrossClues.length > 0) {
    cluesHtml += '<h4>Across</h4><ul>';
    for (const clue of acrossClues) {
      cluesHtml += `<li><strong>${clue.number} Across:</strong> ${esc(clue.clueText)} (${clue.answer.length})</li>`;
    }
    cluesHtml += '</ul>';
  }
  if (downClues.length > 0) {
    cluesHtml += '<h4>Down</h4><ul>';
    for (const clue of downClues) {
      cluesHtml += `<li><strong>${clue.number} Down:</strong> ${esc(clue.clueText)} (${clue.answer.length})</li>`;
    }
    cluesHtml += '</ul>';
  }
  cluesEl.innerHTML = cluesHtml;

  const checkBtn = document.getElementById('crossword-check') as HTMLButtonElement | null;
  const backBtn = document.getElementById('crossword-back') as HTMLButtonElement | null;

  checkBtn?.addEventListener('click', () => {
    let allCorrect = true;
    let anyFilled = false;

    for (const clue of grid.clues) {
      let clueCorrect = true;
      for (let i = 0; i < clue.positions.length; i++) {
        const pos = clue.positions[i];
        const input = cellMap.get(`${pos.row},${pos.col}`);
        if (!input) continue;
        const letter = (input.value || '').toUpperCase().trim();
        if (letter === '') {
          clueCorrect = false;
          allCorrect = false;
          continue;
        }
        anyFilled = true;
        const expected = clue.answer[i];
        const accepted = [clue.answer, ...clue.acceptedOrthography].map((a) => a[i].toUpperCase());
        if (!accepted.includes(letter)) {
          clueCorrect = false;
          allCorrect = false;
          input.classList.add('incorrect');
          setTimeout(() => input.classList.remove('incorrect'), 800);
        } else {
          input.classList.add('correct');
        }
      }
      if (clueCorrect) {
        announce(`Clue ${clue.number} ${clue.direction} correct.`);
      }
    }

    if (allCorrect && anyFilled) {
      slots.completed = true;
      announce('Crossword complete. All words correct.');
      checkBtn.disabled = true;
    } else if (!anyFilled) {
      announce('Please enter some letters first.');
    } else {
      announce('Some answers are not yet correct. Check the highlighted cells.');
    }
  });

  backBtn?.addEventListener('click', () => {
    onComplete({ gameId: 'crossword', score: 0, completed: !!slots.completed });
  });
}
