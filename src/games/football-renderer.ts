import { roundProgress } from './round-progress';
// src/games/football-renderer.ts — Game 08 Football Manager renderer
// §5.8: top-down pitch, direction verbs, coach commands, real mechanics

import { GameState } from './engine';
import {
  FOOTBALL_INSTRUCTIONS,
  FootballInstruction,
  createFootballState,
  evaluateFootballAction,
  getCurrentInstruction,
} from './football';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderFootballGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress('football', slots, ['currentInstructionIndex', 'score', 'ballOwner', 'ballShift']);
  let currentInstructionIndex: number = slots.currentInstructionIndex ?? 0;
  let score: number = slots.score ?? 0;



  container.innerHTML = `
    <div class="football-game" role="region" aria-label="Football Manager">
      <div class="football-header">
        <h2>Football Manager</h2>
        <div class="football-score">
          <span id="foot-score">${score}</span> / <span id="foot-total">${FOOTBALL_INSTRUCTIONS.length}</span>
        </div>
      </div>

      <div class="football-pitch" id="football-pitch" role="region" aria-label="Football pitch">
        <div class="pitch-markings" aria-hidden="true"></div>
        <div class="player-token" id="player-p1" data-player="p1" aria-label="Player 1 (you, has ball)"></div>
        <div class="player-token" id="player-p2" data-player="p2" aria-label="Player 2 (you)"></div>
        <div class="player-token" id="player-p3" data-player="p3" aria-label="Player 3 (you)"></div>
        <div class="player-token bot" id="player-b1" data-player="b1" aria-label="Computer defender"></div>
        <div class="player-token bot" id="player-b2" data-player="b2" aria-label="Computer defender"></div>
        <div class="ball" id="football-ball" aria-hidden="true"></div>
        <div class="goal" id="goal-left" aria-label="Goal left"></div>
        <div class="goal" id="goal-right" aria-label="Goal right"></div>
      </div>

      <div class="football-instructions" id="football-instructions">
        <h3 id="foot-instr-title">Coach instruction</h3>
        <p id="foot-instr-dutch" lang="nl"></p>
        <p id="foot-instr-meaning"></p>
        <button class="btn btn-outline" id="foot-replay">Replay</button>
      </div>

      <div class="football-controls" id="football-controls">
        <div class="football-command-picker" id="football-command-picker"></div>
        <button class="btn btn-primary" id="foot-confirm" disabled>Confirm</button>
        <button class="btn btn-outline" id="foot-hint">Hint</button>
      </div>

      <div id="football-feedback" class="feedback" aria-live="polite"></div>

      <div class="football-result" id="football-result" style="display:none">
        <h2>Round complete!</h2>
        <p id="foot-result-text"></p>
        <button class="btn btn-primary" id="foot-play-again">Play again</button>
        <button class="btn btn-outline" id="foot-back-to-games">Try a new situation</button>
      </div>
    </div>
  `;

  const pitch = document.getElementById('football-pitch') as HTMLElement | null;
  const instrDutch = document.getElementById('foot-instr-dutch') as HTMLElement | null;
  const instrMeaning = document.getElementById('foot-instr-meaning') as HTMLElement | null;
  const commandPicker = document.getElementById('football-command-picker') as HTMLElement | null;
  const confirmBtn = document.getElementById('foot-confirm') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('foot-hint') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('football-feedback')!;
  const resultDiv = document.getElementById('football-result') as HTMLElement | null;
  const resultText = document.getElementById('foot-result-text') as HTMLElement | null;
  const scoreEl = document.getElementById('foot-score') as HTMLElement | null;
  const replayBtn = document.getElementById('foot-replay') as HTMLButtonElement | null;

  const playerEls: Record<string, HTMLElement> = {};
    document.querySelectorAll('.player-token').forEach((el) => {
      const elem = el as HTMLElement;
      playerEls[elem.dataset.player!] = elem;
    });

  let selectedCommand: string | null = null;

  function renderPitch(): void {
    if (!pitch) return;
    // Position players on 6x4 grid
    const positions: Record<string, { x: number; y: number }> = {
      p1: { x: 15, y: 50 }, p2: { x: 40, y: 50 }, p3: { x: 65, y: 50 },
      b1: { x: 30, y: 20 }, b2: { x: 55, y: 80 },
    };
    for (const [pid, pos] of Object.entries(positions)) {
      const el = playerEls[pid];
      if (el) {
        el.style.left = `${pos.x + (slots.ballShift?.[pid] ?? 0)}%`;
        el.style.top = `${pos.y}%`;
      }
    }
    // Ball with owner
    const ball = document.getElementById('football-ball') as HTMLElement | null;
    const owner = slots.ballOwner;
    if (ball && owner === 'goal') {
      ball.style.left = '94%';
      ball.style.top = '50%';
    } else if (ball && playerEls[owner]) {
      const oEl = playerEls[owner];
      ball.style.left = oEl.style.left;
      ball.style.top = oEl.style.top;
      ball.style.display = 'block';
    }
  }

  function renderInstruction(): void {
    const current = getCurrentInstruction(state);
    if (!current) {
      showResult();
      return;
    }
    currentInstructionIndex = (state.boardSlots as any).currentInstructionIndex;
    if (scoreEl) scoreEl.textContent = String(score);

    if (instrDutch) instrDutch.textContent = current.dutch;
    if (instrMeaning) instrMeaning.textContent = '';

    // Render command picker
    if (commandPicker) {
      commandPicker.innerHTML = '<strong>Choose your action:</strong>';
      for (const accepted of ['links', 'rechts', 'terug', 'stop', 'schiet']) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-outline foot-cmd ${selectedCommand === accepted ? 'selected' : ''}`;
        btn.textContent = accepted;
        btn.addEventListener('click', () => {
          selectedCommand = accepted;
          updateConfirmState();
        });
        commandPicker.appendChild(btn);
      }
    }
  }

  function updateConfirmState(): void {
    if (confirmBtn) confirmBtn.disabled = !selectedCommand;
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

  function showResult(): void {
    if (resultDiv) resultDiv.style.display = 'block';
    if (resultText) resultText.textContent = `You completed ${score} of ${FOOTBALL_INSTRUCTIONS.length} instructions. Well done, coach!`;
    announce(`Round complete. ${score} of ${FOOTBALL_INSTRUCTIONS.length} instructions correct.`);
  }

  confirmBtn?.addEventListener('click', () => {
    if (!getCurrentInstruction(state) || !selectedCommand || confirmBtn.disabled) return;

    hideFeedback();
    confirmBtn.disabled = true;

    const result = evaluateFootballAction(state, selectedCommand);

    if (result.ok) {
      progress.save();
      showFeedback(result.msg, 'ok');
      score = (state.boardSlots as any).score;
      currentInstructionIndex = (state.boardSlots as any).currentInstructionIndex;

      renderPitch();
      if (currentInstructionIndex >= FOOTBALL_INSTRUCTIONS.length) {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          showResult();
        }, 1500);
      } else {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          hideFeedback();
          confirmBtn.disabled = false;
          selectedCommand = null;
          renderInstruction();
          renderPitch();
        }, 1500);
      }
    } else {
      showFeedback(result.msg, 'miss');
      confirmBtn.disabled = false;
    }
  });

  hintBtn?.addEventListener('click', () => {
    const instruction = getCurrentInstruction(state);
    if (!instruction) return;
    showFeedback(`Hint: ${instruction.hint}.`, 'miss');
  });

  replayBtn?.addEventListener('click', () => {
    const instruction = getCurrentInstruction(state);
    if (!instruction) return;
    speak(instruction.dutch, { lang: 'nl-NL', speed: 0.9 });
  });

  document.getElementById('foot-play-again')?.addEventListener('click', () => {
    progress.reset();
    const newState = createFootballState();
    renderFootballGame(container, newState, onComplete);
  });
  document.getElementById('foot-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'football', score, completed: currentInstructionIndex >= FOOTBALL_INSTRUCTIONS.length });
  });

  renderPitch();
  if (currentInstructionIndex >= FOOTBALL_INSTRUCTIONS.length) showResult();
  else renderInstruction();
}
