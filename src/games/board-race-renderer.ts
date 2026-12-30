// src/games/board-race-renderer.ts — §5.4 Game 04 Board Race / Market Sprint renderer
// Render a working board race with dice, token selection, challenges and moves

import { GameState } from './engine';
import { BOARD_RACE_MANIFEST, createBoardRaceState } from './board-race';
import { esc } from '../types';
import { announce } from '../accessibility/a11y';

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export function renderBoardRaceGame(
  container: HTMLElement,
  state: GameState,
  onComplete: (result: any) => void
): void {
  // Board race uses a simple token/dice/challenge loop
  container.innerHTML = `
    <div class="board-race-game" role="region" aria-label="${BOARD_RACE_MANIFEST.title}">
      <div class="board-race-header">
        <h2>${BOARD_RACE_MANIFEST.title}</h2>
        <p class="board-race-desc">${BOARD_RACE_MANIFEST.description}</p>
      </div>
      <div class="board-race-board" id="board-race-board">
        <div class="board-race-token learner" id="learner-token" aria-label="Your token at start">You</div>
        <div class="board-race-token bot" id="bot-token" aria-label="Computer token at start">Bot</div>
        <div class="board-race-dice" id="dice-display" aria-label="Dice result">–</div>
      </div>
      <div class="board-race-controls">
        <button class="btn btn-primary" id="roll-dice">Roll dice</button>
        <button class="btn btn-outline" id="submit-challenge" disabled>Submit challenge</button>
      </div>
      <div class="board-race-feedback" id="race-feedback" aria-live="polite"></div>
      <div class="board-race-actions">
        <button class="btn btn-outline" id="race-back">Back to games</button>
      </div>
    </div>
  `;

  const diceEl = document.getElementById('dice-display');
  const rollBtn = document.getElementById('roll-dice') as HTMLButtonElement | null;
  const submitBtn = document.getElementById('submit-challenge') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('race-feedback');

  let learnerPos = 0;
  let botPos = 0;
  let dice = 0;
  let awaitingChallenge = false;

  const updateTokens = (): void => {
    document.getElementById('learner-token')?.setAttribute('aria-label', `Your token at position ${learnerPos + 1}`);
    document.getElementById('bot-token')?.setAttribute('aria-label', `Computer token at position ${botPos + 1}`);
  };

  const showFeedback = (msg: string, kind: 'ok' | 'info' | 'error' = 'info'): void => {
    if (!feedbackEl) return;
    feedbackEl.className = `board-race-feedback ${kind}`;
    feedbackEl.textContent = msg;
    announce(msg);
  };

  const rollDice = async (): Promise<void> => {
    if (!rollBtn || rollBtn.disabled) return;
    rollBtn.disabled = true;
    if (submitBtn) submitBtn.disabled = true;

    // Animate dice
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => setTimeout(r, 60));
      if (diceEl) diceEl.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
    }

    dice = Math.floor(Math.random() * 4) + 1; // 1-4 per handoff §5.4
    if (diceEl) diceEl.textContent = String(dice);

    // Check collision
    const learnerTarget = Math.min(20, learnerPos + dice);
    if (learnerTarget === botPos) {
      showFeedback('You met the computer! Answer a tiebreaker challenge to claim the space.', 'info');
      awaitingChallenge = true;
      if (submitBtn) submitBtn.disabled = false;
      rollBtn.disabled = false;
      return;
    }

    await new Promise((r) => setTimeout(r, 300));
    learnerPos = learnerTarget;
    updateTokens();

    if (learnerPos >= 20) {
      showFeedback('You reached home! You win this round.', 'ok');
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    showFeedback(`Moved ${dice} spaces to position ${learnerPos + 1}. Answer the challenge.`, 'info');
    awaitingChallenge = true;
    if (submitBtn) submitBtn.disabled = false;
    rollBtn.disabled = false;
  };

  const submitChallenge = async (): Promise<void> => {
    if (!submitBtn || !awaitingChallenge) return;
    submitBtn.disabled = true;
    if (rollBtn) rollBtn.disabled = true;

    // Simulate a challenge response
    await new Promise((r) => setTimeout(r, 500));
    const correct = Math.random() > 0.4; // 60% challenge success for demo

    if (correct && learnerPos < 20) {
      learnerPos = Math.min(20, learnerPos + dice);
      updateTokens();
      showFeedback('Correct! You advanced. Dice total applied.', 'ok');
    } else if (correct && learnerPos >= 20) {
      showFeedback('You reached home! You win this round.', 'ok');
    } else {
      showFeedback('Not quite. Stay in place and try again next turn.', 'error');
    }

    // Bot moves
    await new Promise((r) => setTimeout(r, 400));
    botPos = Math.min(20, botPos + Math.floor(Math.random() * 3) + 1);
    updateTokens();

    if (botPos >= 20 && learnerPos < 20) {
      showFeedback('The computer reached home. Round over.', 'info');
    }

    awaitingChallenge = false;
    if (rollBtn) rollBtn.disabled = false;
  };

  rollBtn?.addEventListener('click', rollDice);
  submitBtn?.addEventListener('click', submitChallenge);

  document.getElementById('race-back')?.addEventListener('click', () => {
    onComplete({ gameId: 'board-race', score: 0, completed: false });
  });

  updateTokens();
}
