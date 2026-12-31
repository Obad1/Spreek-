// src/games/claim-square-renderer.ts — §5.2 Game 02 Tactical Grid / Claim the Square renderer

import { GameState } from './engine';
import { CLAIM_SQUARE_MANIFEST, createClaimSquareState, evaluateClaimSquareAnswer, claimCell, checkWinner, botMove, WIN_LINES } from './claim-square';
import { progressCredit } from './progress-credit';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';
import { getRandomChallenge } from '../content/challenges';

export function renderClaimSquareGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  container.innerHTML = `
    <div class="claim-square-game" role="region" aria-label="Claim the Square">
      <div class="claim-header">
        <h2>Claim the Square</h2>
        <div class="claim-status">Turn <span id="claim-turn">1</span> — Your turn</div>
      </div>

      <div class="claim-board" id="claim-board">
        <!-- 3x3 grid rendered here -->
      </div>

      <div class="claim-challenge" id="claim-challenge" style="display:none">
        <h3>Claim this square</h3>
        <p id="claim-challenge-text"></p>
        <div id="claim-challenge-input"></div>
        <button class="btn btn-primary" id="claim-confirm">Confirm</button>
        <button class="btn btn-outline" id="claim-hint">Hint</button>
        <div id="claim-feedback" class="feedback" style="margin-top:1rem"></div>
      </div>

      <div class="claim-result" id="claim-result" style="display:none">
        <h2 id="claim-result-title">Game Over</h2>
        <p id="claim-result-text"></p>
        <button class="btn btn-primary" id="claim-play-again">Play again</button>
        <button class="btn btn-outline" id="claim-back">Finish round</button>
      </div>
    </div>
  `;

  drawBoard(state);
  setupControls(state, onComplete);
}

function drawBoard(state: GameState): void {
  const board = document.getElementById('claim-board')!;
  board.innerHTML = '';
  board.style.display = 'grid';
  board.style.gridTemplateColumns = 'repeat(3, 1fr)';
  board.style.gap = '8px';
  board.style.maxWidth = '320px';
  board.style.margin = '0 auto';

  const cells = state.boardSlots as Record<string, any>;
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'claim-cell';
    cell.textContent = '';
    cell.dataset.index = i.toString();
    cell.setAttribute('aria-label', `Square ${i + 1}`);

    const cellState = cells[String(i)];
    if (cellState.kind === 'learner') {
      cell.textContent = 'X';
      cell.classList.add('learner');
    } else if (cellState.kind === 'bot') {
      cell.textContent = 'O';
      cell.classList.add('bot');
    }

    board.appendChild(cell);
  }
}

function setupControls(state: GameState, onComplete: (result: any) => void): void {
  const board = document.getElementById('claim-board')!;
  const challengeDiv = document.getElementById('claim-challenge')!;
  const challengeText = document.getElementById('claim-challenge-text')!;
  const challengeInput = document.getElementById('claim-challenge-input')!;
  const confirmBtn = document.getElementById('claim-confirm') as HTMLButtonElement;
  const feedbackDiv = document.getElementById('claim-feedback')!;
  const resultDiv = document.getElementById('claim-result')!;
  const resultTitle = document.getElementById('claim-result-title')!;
  const resultText = document.getElementById('claim-result-text')!;

  let currentSession = state;
  let awaitingAnswer = false;
  let selectedIndex: number | null = null;
  let usedHelp = false;
  document.getElementById('claim-hint')?.addEventListener('click', () => {
    if (!awaitingAnswer || confirmBtn.disabled) return;
    usedHelp = true;
    feedbackDiv.style.display = 'block';
    const active = currentSession.boardSlots.activeChallenge as { hint: string };
    feedbackDiv.textContent = active.hint;
  });

  board.addEventListener('click', (e) => {
    if (awaitingAnswer || currentSession.phase !== 'ready') return;
    const target = e.target as HTMLButtonElement;
    const index = parseInt(target.dataset.index || '-1');
    if (index < 0 || index > 8) return;

    const cellState = (currentSession.boardSlots as Record<string, any>)[String(index)];
    if (cellState.kind !== 'empty') return;

    selectedIndex = index;
    awaitingAnswer = true;
    usedHelp = false;
    presentChallenge(currentSession, index);
  });

  confirmBtn.addEventListener('click', () => {
    if (!awaitingAnswer || selectedIndex === null || confirmBtn.disabled) return;
    confirmBtn.disabled = true;
    const input = challengeInput.querySelector('input') as HTMLInputElement | null;
    if (!input?.value.trim()) { confirmBtn.disabled = false; return; }

    const active = (currentSession.boardSlots as any).activeChallenge;
    const result = evaluateClaimSquareAnswer(
      input.value,
      active ? active.a : [],
      active ? active.hint : 'Try again.'
    );
    feedbackDiv.innerHTML = `
      <div class="${result.ok ? 'feedback ok' : 'feedback miss'}">
        <span class="feedback-tag">${result.ok ? 'Correct' : 'Not yet'}</span>
        <p>${esc(result.ok && usedHelp ? 'Correct with help. Half credit earned.' : result.msg)}</p>
      </div>
    `;
    feedbackDiv.style.display = 'block';

    if (result.ok) {
      confirmBtn.disabled = true;
      setTimeout(() => {
        if (!board.isConnected) return;
        const credit = progressCredit(result.ok, usedHelp);
        const next = claimCell(currentSession, selectedIndex!, credit === 1 ? 'independent' : 'assisted');
        currentSession = next;
        const winner = checkWinner(currentSession.boardSlots as Record<string, any>);
        if (winner) {
          drawBoard(currentSession);
          endGame(currentSession, winner);
        } else {
          // Bot turn
          setTimeout(() => {
            if (!board.isConnected) return;
            const bot = botMove(currentSession);
            currentSession.boardSlots[bot.index] = { kind: 'bot' };
            drawBoard(currentSession);
            const winner2 = checkWinner(currentSession.boardSlots as Record<string, any>);
            if (winner2) {
              endGame(currentSession, winner2);
            } else {
              currentSession.phase = 'ready';
              awaitingAnswer = false;
              confirmBtn.disabled = false;
              challengeDiv.style.display = 'none';
            }
          }, 800);
        }
      }, 1000);
    } else {
      setTimeout(() => {
        awaitingAnswer = false;
        confirmBtn.disabled = false;
        challengeDiv.style.display = 'none';
      }, 1000);
    }
  });

  document.getElementById('claim-play-again')?.addEventListener('click', () => {
    location.reload();
  });
  document.getElementById('claim-back')?.addEventListener('click', () => {
    onComplete({ gameId: 'claim-square', score: currentSession.round, completed: checkWinner(currentSession.boardSlots as Record<string, any>) === 'learner' });
  });
}

function presentChallenge(state: GameState, index: number): void {
  const challengeDiv = document.getElementById('claim-challenge')!;
  const challengeText = document.getElementById('claim-challenge-text')!;
  const challengeInput = document.getElementById('claim-challenge-input')!;
  const confirmBtn = document.getElementById('claim-confirm') as HTMLButtonElement;
  const feedbackDiv = document.getElementById('claim-feedback')!;

  challengeDiv.style.display = 'block';
  feedbackDiv.style.display = 'none';
  confirmBtn.disabled = false;

  const level = (state.boardSlots as any).level || 'A1';
  const challenge = getRandomChallenge('skill-00A-greetings', level);
  const q = challenge
    ? { p: challenge.prompt, a: challenge.accepted, hint: challenge.hint }
    : { p: 'Say hallo in Dutch.', a: ['hallo'], hint: 'Hallo = hello.' };

  // Store the active challenge so evaluation checks against the exact question shown.
  (state.boardSlots as any).activeChallenge = q;

  challengeText.textContent = q.p;
  challengeInput.innerHTML = `<input type="text" id="claim-answer-input" placeholder="Type your answer" class="lesson-input" lang="nl" />`;
  confirmBtn.textContent = 'Confirm';

  const input = document.getElementById('claim-answer-input') as HTMLInputElement | null;
  input?.focus();

}

function endGame(state: GameState, winner: 'learner' | 'bot' | 'draw'): void {
  const resultDiv = document.getElementById('claim-result')!;
  const resultTitle = document.getElementById('claim-result-title')!;
  const resultText = document.getElementById('claim-result-text')!;

  resultDiv.style.display = 'block';
  if (winner === 'learner') {
    resultTitle.textContent = 'You Win!';
    resultText.textContent = 'You claimed three squares in a row!';
    announce('You won the game!');
  } else if (winner === 'bot') {
    resultTitle.textContent = 'Computer Wins';
    resultText.textContent = 'The computer claimed three squares. Try again!';
    announce('The computer won the game.');
  } else {
    resultTitle.textContent = 'Draw';
    resultText.textContent = 'All squares filled with no winner.';
    announce('The game ended in a draw.');
  }
}
