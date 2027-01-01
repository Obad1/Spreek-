// src/games/memory-renderer.ts — Game 12 Memory Match renderer
// §5.12: flip cards, match word with meaning/picture, recall without cards

import { GameState } from './engine';
import {
  MEMORY_PAIRS,
  MemoryPair,
  buildMemoryBoard,
  createMemoryState,
  getMemoryPair,
} from './memory';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderMemoryGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  let board: any[] = slots.board ?? [];
  let flipped: string[] = slots.flipped ?? [];
  let matched: string[] = slots.matched ?? [];
  let attempts: number = slots.attempts ?? 0;
  let score: number = slots.score ?? 0;

  const pairs = MEMORY_PAIRS;

  container.innerHTML = `
    <div class="memory-game" role="region" aria-label="Memory Match">
      <div class="memory-header">
        <h2>Memory Match</h2>
        <div class="memory-score">
          <span id="memory-score">${score}</span> / <span id="memory-total">${pairs.length}</span>
        </div>
      </div>

      <div class="memory-board" id="memory-board" role="grid" aria-label="Memory cards"></div>

      <div class="memory-controls" id="memory-controls">
        <button class="btn btn-primary" id="memory-play-again" style="display:none">Play again</button>
        <button type="button" class="btn btn-outline" data-screen="games">Back to games</button>
      </div>

      <div id="memory-feedback" class="feedback" aria-live="polite"></div>

      <div class="memory-result" id="memory-result" style="display:none">
        <h2>Memory complete!</h2>
        <p id="memory-result-text"></p>
        <button class="btn btn-outline" id="memory-back">Try a new situation</button>
      </div>
    </div>
  `;

  const boardEl = document.getElementById('memory-board') as HTMLElement | null;
  const feedbackEl = document.getElementById('memory-feedback')!;
  const resultDiv = document.getElementById('memory-result') as HTMLElement | null;
  const resultText = document.getElementById('memory-result-text') as HTMLElement | null;
  const scoreEl = document.getElementById('memory-score') as HTMLElement | null;
  const playAgainBtn = document.getElementById('memory-play-again') as HTMLButtonElement | null;

  let lock = false;

  function renderBoard(): void {
    if (!boardEl) return;
    boardEl.innerHTML = '';
    for (const card of board) {
      const isMatched = matched.includes(card.pairId);
      const isFlipped = flipped.includes(card.id) && !isMatched;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `memory-card ${isMatched ? 'matched' : ''} ${isFlipped ? 'flipped' : ''}`;
      btn.dataset.id = card.id;
      btn.dataset.pairId = card.pairId;
      btn.disabled = isMatched || lock || (flipped.length >= 2 && !isFlipped);
      btn.innerHTML = isFlipped || isMatched
        ? card.type === 'word' ? `<strong lang="nl">${esc(card.content)}</strong>` : esc(card.content)
        : '?';
      const index = board.indexOf(card) + 1;
      btn.setAttribute('aria-label', isMatched || isFlipped ? card.content : `Hidden card ${index}`);
      btn.addEventListener('click', () => {
        if (lock || isMatched || isFlipped) return;
        flipCard(card.id);
      });
      boardEl.appendChild(btn);
    }
    if (scoreEl) scoreEl.textContent = String(matched.length);
  }

  function flipCard(cardId: string): void {
    if (flipped.length >= 2) return;
    flipped.push(cardId);
    const card = board.find((c) => c.id === cardId)!;

    // If word card, speak the word
    if (card.type === 'word') {
      speak(card.content, { lang: 'nl-NL', speed: 0.9 });
    }

    renderBoard();

    if (flipped.length === 2) {
      lock = true;
      setTimeout(() => {
        if (boardEl?.isConnected) checkMatch();
      }, 700);
    }
  }

  function checkMatch(): void {
    const [id1, id2] = flipped;
    const c1 = board.find((c) => c.id === id1)!;
    const c2 = board.find((c) => c.id === id2)!;

    if (c1.pairId === c2.pairId && c1.id !== c2.id) {
      // Match
      matched.push(c1.pairId);
      attempts++;
      announce(`Match found: ${c1.content}.`);
      if (matched.length === pairs.length) {
        setTimeout(() => {
          if (resultDiv) resultDiv.style.display = 'block';
          if (resultText) resultText.textContent = `All ${pairs.length} pairs matched! Now try to recall the words without cards.`;
          announce(`Memory complete. All ${pairs.length} pairs matched.`);
        }, 500);
      }
    } else {
      // Miss — flip back
      attempts++;
      announce('Not a match. Try again.');
    }

    flipped = [];
    lock = false;
    renderBoard();
  }

  function showFeedback(msg: string, kind: 'ok' | 'miss'): void {
    feedbackEl.innerHTML = `
      <div class="feedback ${kind}">
        <span class="feedback-tag">${kind === 'ok' ? 'Correct' : 'Not yet'}</span>
        <p>${esc(msg)}</p>
      </div>
    `;
    feedbackEl.className = 'feedback ' + kind;
    feedbackEl.style.display = 'block';
    announce(msg);
  }

  function hideFeedback(): void {
    feedbackEl.style.display = 'none';
    feedbackEl.innerHTML = '';
  }

  playAgainBtn?.addEventListener('click', () => {
    const newState = createMemoryState();
    renderMemoryGame(container, newState, onComplete);
  });
  document.getElementById('memory-back')?.addEventListener('click', () => {
    onComplete({ gameId: 'memory', score: matched.length, completed: matched.length === pairs.length });
  });

  renderBoard();
}
