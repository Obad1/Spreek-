import { roundProgress } from './round-progress';
// src/games/house-renderer.ts — Game 09 House Explorer renderer
// §5.9: cutaway house, rooms, furniture, spatial prepositions, repair requests

import { GameState } from './engine';
import {
  HOUSE_FURNITURE,
  HOUSE_INSTRUCTIONS,
  HOUSE_ROOMS,
  HouseFurniture,
  HouseInstruction,
  createHouseState,
  evaluateHouseAnswer,
  getCurrentHouseInstruction,
  getHouseFurnitureInRoom,
} from './house';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderHouseGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress('house', slots, ['currentInstructionIndex', 'score', 'completed']);
  let currentInstructionIndex: number = slots.currentInstructionIndex ?? 0;
  let score: number = slots.score ?? 0;



  container.innerHTML = `
    <div class="house-game" role="region" aria-label="House Explorer">
      <div class="house-header">
        <h2>House Explorer</h2>
        <div class="house-score">
          <span id="house-score">${score}</span> / <span id="house-total">${HOUSE_INSTRUCTIONS.length}</span>
        </div>
      </div>

      <div class="house-map" id="house-map" role="region" aria-label="House floor plan">
        ${HOUSE_ROOMS.map((room) => `
          <div class="house-room" data-room="${room.id}" style="
            left: ${room.x}px; top: ${room.y}px; width: ${room.w}px; height: ${room.h}px;
          " role="button" tabindex="0" aria-label="${room.name}">
            <div class="room-label">${room.nlName}</div>
            <div class="room-furniture" id="furniture-${room.id}"></div>
          </div>
        `).join('')}
      </div>

      <div class="house-instructions" id="house-instructions">
        <h3 id="house-instr-title">Request</h3>
        <p id="house-instr-dutch" lang="nl"></p>
        <p id="house-instr-meaning"></p>
        <button class="btn btn-outline" id="house-replay">Replay</button>
      </div>

      <div class="house-controls" id="house-controls">
        <div class="house-object-picker" id="house-object-picker"></div>
        <button class="btn btn-primary" id="house-confirm" disabled>Confirm</button>
        <button class="btn btn-outline" id="house-hint">Hint</button>
      </div>

      <div id="house-feedback" class="feedback" aria-live="polite"></div>

      <div class="house-result" id="house-result" style="display:none">
        <h2>House tour complete!</h2>
        <p id="house-result-text"></p>
        <button class="btn btn-primary" id="house-play-again">Play again</button>
        <button class="btn btn-outline" id="house-back-to-games">Try a new situation</button>
      </div>
    </div>
  `;

  const map = document.getElementById('house-map') as HTMLElement | null;
  const instrDutch = document.getElementById('house-instr-dutch') as HTMLElement | null;
  const instrMeaning = document.getElementById('house-instr-meaning') as HTMLElement | null;
  const objectPicker = document.getElementById('house-object-picker') as HTMLElement | null;
  const confirmBtn = document.getElementById('house-confirm') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('house-hint') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('house-feedback')!;
  const resultDiv = document.getElementById('house-result') as HTMLElement | null;
  const resultText = document.getElementById('house-result-text') as HTMLElement | null;
  const scoreEl = document.getElementById('house-score') as HTMLElement | null;
  const replayBtn = document.getElementById('house-replay') as HTMLButtonElement | null;

  let selectedObject: string | null = null;

  function renderMap(): void {
    if (!map) return;
    // Place furniture in rooms
    for (const room of HOUSE_ROOMS) {
      const furnitureDiv = document.getElementById(`furniture-${room.id}`) as HTMLElement | null;
      if (!furnitureDiv) continue;
      furnitureDiv.innerHTML = '';
      const roomFurn = getHouseFurnitureInRoom(room.id);
      for (const furn of roomFurn) {
        const el = document.createElement('div');
        el.className = 'house-furn-item';
        el.textContent = furn.nlName;
        el.style.left = `${((furn.x - room.x) / room.w) * 100}%`;
        el.style.top = `${((furn.y - room.y) / room.h) * 100}%`;
        el.dataset.id = furn.id;
        el.addEventListener('click', () => {
          selectedObject = furn.id;
          updateConfirmState();
          // Highlight
          document.querySelectorAll('.house-furn-item').forEach((e) => e.classList.remove('selected'));
          el.classList.add('selected');
        });
        furnitureDiv.appendChild(el);
      }
    }
  }

  function renderInstruction(): void {
    const current = getCurrentHouseInstruction(state);
    if (!current) {
      showResult();
      return;
    }
    currentInstructionIndex = (state.boardSlots as any).currentInstructionIndex;
    if (scoreEl) scoreEl.textContent = String(score);

    if (instrDutch) instrDutch.textContent = current.dutch;
    if (instrMeaning) instrMeaning.textContent = '';

    speak(current.dutch, { lang: 'nl-NL', speed: 0.9, onEnd: () => {
      announce('House instruction finished.');
    } });

    // Render object picker
    if (objectPicker) {
      objectPicker.innerHTML = '<strong>Choose object:</strong>';
      const options = HOUSE_FURNITURE;
      for (const furn of options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-outline house-obj ${selectedObject === furn.id ? 'selected' : ''}`;
        btn.textContent = furn.nlName;
        btn.addEventListener('click', () => {
          selectedObject = furn.id;
          updateConfirmState();
        });
        objectPicker.appendChild(btn);
      }
    }
  }

  function updateConfirmState(): void {
    if (confirmBtn) confirmBtn.disabled = !selectedObject;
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
    if (resultText) resultText.textContent = `You completed ${score} of ${HOUSE_INSTRUCTIONS.length} requests. House explored!`;
    announce(`House tour complete. ${score} of ${HOUSE_INSTRUCTIONS.length} requests correct.`);
  }

  confirmBtn?.addEventListener('click', () => {
    if (!getCurrentHouseInstruction(state) || !selectedObject || confirmBtn.disabled) return;

    hideFeedback();
    confirmBtn.disabled = true;

    const chosen = HOUSE_FURNITURE.find((item) => item.id === selectedObject);
    if (!chosen) { confirmBtn.disabled = false; return; }
    const result = evaluateHouseAnswer(state, chosen.nlName);

    if (result.ok) {
      progress.save();
      showFeedback(result.msg, 'ok');
      score = (state.boardSlots as any).score;
      currentInstructionIndex = (state.boardSlots as any).currentInstructionIndex;

      if (currentInstructionIndex >= HOUSE_INSTRUCTIONS.length) {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          showResult();
        }, 1500);
      } else {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          hideFeedback();
          confirmBtn.disabled = false;
          selectedObject = null;
          renderInstruction();
          renderMap();
        }, 1500);
      }
    } else {
      showFeedback(result.msg, 'miss');
      confirmBtn.disabled = false;
    }
  });

  hintBtn?.addEventListener('click', () => {
    const instruction = getCurrentHouseInstruction(state);
    if (!instruction) return;
    showFeedback(`Hint: ${instruction.hint}.`, 'miss');
  });

  replayBtn?.addEventListener('click', () => {
    const instruction = getCurrentHouseInstruction(state);
    if (!instruction) return;
    speak(instruction.dutch, { lang: 'nl-NL', speed: 0.9 });
  });

  document.getElementById('house-play-again')?.addEventListener('click', () => {
    progress.reset();
    const newState = createHouseState();
    renderHouseGame(container, newState, onComplete);
  });
  document.getElementById('house-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'house', score, completed: currentInstructionIndex >= HOUSE_INSTRUCTIONS.length });
  });

  renderMap();
  if (currentInstructionIndex >= HOUSE_INSTRUCTIONS.length) showResult();
  else renderInstruction();
}
