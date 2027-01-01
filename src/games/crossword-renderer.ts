import { openGameTransfer } from './game-transfer';
// src/games/crossword-renderer.ts — §5.3 Game 03 Crossword / Clue Grid renderer
// Renders validated crossword grid; validates schema before building (BUG-08)

import { GameState } from './engine';
import { CROSSWORD_VARIANTS, validateCrosswordGrid, CrosswordGrid } from './crossword';
import { activeProfileId, profileKey } from '../data/profile';
import { get, put } from '../data/storage';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES, MILK_MEDIA, MILK_ORDER_TASK } from '../content/first-food';
import { LESSONS } from '../content/lessons';
import { gradeTask, recordWrittenPractice } from '../learning/lesson-engine';
import { mountRecording } from '../media/recording';
import { speak } from '../media/audio';
import { esc, matchAnswer } from '../types';
import { announce } from '../accessibility/a11y';
import { qwertyKeyboard } from '../ui/shell';

export function renderCrosswordGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const variantId = slots.variantId || 'crossword-a1-001';
  const variant = CROSSWORD_VARIANTS.find((v) => v.id === variantId);
  const grid = slots.dailyDate ? slots.grid as CrosswordGrid : variant?.grid;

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

  const independent = slots.mode === 'independent';
  const puzzleKey = slots.dailyDate ? grid.id : independent ? `${variantId}:independent` : variantId;
  const pictureRound = grid.clues.some((clue) => clue.picture);
  container.innerHTML = `
    <div class="crossword-game" role="region" aria-label="Crossword">
      <div class="crossword-header">
        <h2>Crossword</h2>
        <p class="crossword-desc">${slots.dailyDate ? `Daily first foods · ${esc(slots.dailyDate)}` : 'Fill in the grid with the correct Dutch words.'}</p>
        ${grid.level === 'Pre-A1' && !pictureRound && !independent ? '<details><summary>Warm up with three market words</summary><p>Milk is <span lang="nl">melk</span>, bowl is <span lang="nl">kom</span> and knife is <span lang="nl">mes</span>.</p></details>' : ''}
      </div>
      ${pictureRound && !independent && !slots.dailyDate ? `<details class="card">
        <summary>Guide me through this grid</summary>
        <ol><li>Tap a picture clue to select its row.</li><li>Use Listen to clue or Hint if you need help.</li><li>Type one letter in each square. Backspace lets you correct a letter.</li><li>Use Check word for practice or check the whole grid to continue to the counter.</li></ol>
        <form id="crossword-warmup">
          <label>Try spelling <span lang="nl">melk</span> here before you use the grid.
            <input lang="nl" maxlength="4" autocomplete="off" spellcheck="false" required>
          </label>
          <button type="submit" class="btn btn-outline">Check practice spelling</button>
          <p role="status"></p>
        </form>
      </details>` : ''}
      <div class="crossword-layout">
        <aside class="crossword-clue-panel">
          <div class="crossword-clues" id="crossword-clues"></div>
          ${pictureRound && (independent || slots.dailyDate) ? '' : '<button class="btn btn-outline" type="button" id="crossword-listen">Listen to clue</button>'}
        </aside>
        <div class="crossword-board-panel">
          <div class="crossword-board" id="crossword-board"></div>
          <p id="crossword-feedback" role="status"></p>
          <button type="button" class="btn btn-outline" id="crossword-direction" hidden>Switch clue direction</button>
          <details id="crossword-keyboard">
            <summary>Use on-screen keyboard</summary>
          </details>
          <div class="crossword-controls">
            ${pictureRound && !independent && !slots.dailyDate ? `
              <button class="btn btn-outline" type="button" id="crossword-hint">Hint</button>
              <button class="btn btn-outline" type="button" id="crossword-check-word">Check word</button>
            ` : ''}
            <button class="btn btn-primary" id="crossword-check">Check</button>
            <button class="btn btn-outline" id="crossword-back">Back to games</button>
          </div>
        </div>
      </div>
      <div id="crossword-transfer"></div>
    </div>`;

  const board = document.getElementById('crossword-board') as HTMLElement;
  const cluesEl = document.getElementById('crossword-clues') as HTMLElement;

  board.style.display = 'grid';
  board.style.gridTemplateColumns = `repeat(${grid.width}, minmax(0, 1fr))`;
  board.style.maxWidth = `${grid.width * 46}px`;
  board.style.gap = '2px';
  board.style.margin = '0 auto';

  const cellMap = new Map<string, HTMLInputElement>();
  const draftKey = profileKey(`crossword:${puzzleKey}`);
  let answers: Record<string, string> = {};
  try {
    answers = JSON.parse(localStorage.getItem(draftKey) ?? '{}') ?? {};
  } catch {
    // A malformed draft can be replaced by the next edit.
  }
  const positionKey = ({ row, col }: { row: number; col: number }) => `${row},${col}`;
  let active = grid.clues[0];
  const supportKey = profileKey(`crossword-help:${puzzleKey}`);
  let usedHelp = false;
  const clueKey = profileKey(`crossword-clue:${puzzleKey}`);
  try {
    usedHelp = localStorage.getItem(supportKey) === 'yes';
    const savedClue = localStorage.getItem(clueKey);
    active = grid.clues.find((clue) => clue.id === savedClue) ?? active;
  } catch {
    // Clue selection still works without storage.
  }
  function highlightClue(): void {
    const positions = new Set(active.positions.map(positionKey));
    cellMap.forEach((input, key) => input.classList.toggle('active-clue', positions.has(key)));
    cluesEl.querySelectorAll<HTMLButtonElement>('[data-clue]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.clue === active.id));
    });
    try { localStorage.setItem(clueKey, active.id); } catch { /* The board remains usable. */ }
  }
  let selectedCell: HTMLInputElement | undefined;
  const direction = container.querySelector<HTMLButtonElement>('#crossword-direction')!;
  const intersections = new Map<HTMLInputElement, (typeof grid.clues)[number][]>();
  function syncDirection(): void {
    direction.hidden = !selectedCell || selectedCell.readOnly || (intersections.get(selectedCell)?.length ?? 0) < 2;
  }
  const feedback = container.querySelector<HTMLElement>('#crossword-feedback')!;
  function selectClue(clue: typeof active): void {
    active = clue;
    highlightClue();
    const pos = clue.positions.find((p) => !answers[positionKey(p)]) ?? clue.positions[0];
    cellMap.get(positionKey(pos))?.focus();
    syncDirection();
    feedback.textContent = `${clue.number} ${clue.direction}. ${clue.picture ? 'Use the matching picture.' : clue.clueText}`;
  }

  function switchDirection(input: HTMLInputElement): void {
    const choices = intersections.get(input);
    if (input.readOnly || !choices || choices.length < 2) return;
    active = choices[(choices.indexOf(active) + 1) % choices.length];
    highlightClue();
    feedback.textContent = `${active.number} ${active.direction}. ${active.picture ? 'Use the matching picture.' : active.clueText}`;
    input.focus({ preventScroll: true });
  }

  direction.onclick = () => {
    if (selectedCell) switchDirection(selectedCell);
  };

  // Render cells
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells.find((c) => c.row === row && c.col === col);
      if (!cell || cell.blocked) {
        const blocker = document.createElement('div');
        blocker.className = 'crossword-cell blocked';
        blocker.style.aspectRatio = '1';
        board.appendChild(blocker);
        continue;
      }

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.className = 'crossword-cell';
      input.style.width = '100%';
      input.style.minWidth = '0';
      input.style.minHeight = '38px';
      input.style.textAlign = 'center';
      input.style.fontSize = '1.2rem';
      input.style.textTransform = 'uppercase';
      input.lang = 'nl';
      input.placeholder = cell.number ? String(cell.number) : '';
      input.setAttribute('data-row', String(row));
      input.setAttribute('data-col', String(col));
      const key = `${row},${col}`;
      input.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}`);
      input.value = answers[key] || '';
      const here = grid.clues.filter((clue) => clue.positions.some((pos) => positionKey(pos) === key));
      intersections.set(input, here);
      let alreadyFocused = false;
      input.onpointerdown = () => { alreadyFocused = document.activeElement === input; };
      input.onclick = () => {
        if (alreadyFocused && here.length > 1) {
          switchDirection(input);
          return;
        }
        if (!here.includes(active) && here.length) active = here[0];
        highlightClue();
        feedback.textContent = `${active.number} ${active.direction}. ${active.picture ? 'Use the matching picture.' : active.clueText}`;
      };
      input.onfocus = () => {
        selectedCell = input;
        syncDirection();
        if (!here.includes(active) && here.length) {
          active = here[0];
          highlightClue();
        }
      };
      input.oninput = () => {
        input.value = input.value.normalize('NFC').toUpperCase().replace(/[^\p{L}]/gu, '').slice(0, 1);
        answers[key] = input.value;
        input.classList.remove('correct', 'incorrect');
        try {
          localStorage.setItem(draftKey, JSON.stringify(answers));
        } catch {
          feedback.textContent = 'The board could not be saved on this device.';
        }
        const index = active.positions.findIndex((pos) => positionKey(pos) === key);
        const next = active.positions[index + 1];
        if (input.value && index >= 0 && next) cellMap.get(positionKey(next))?.focus();
      };
      input.onkeydown = (event) => {
        if (event.key === 'Enter' && here.length > 1) {
          event.preventDefault();
          switchDirection(input);
          return;
        }
        const delta: Record<string, [number, number]> = {
          ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        };
        const move = delta[event.key];
        if (move) {
          event.preventDefault();
          cellMap.get(`${row + move[0]},${col + move[1]}`)?.focus();
        } else if (event.key === 'Backspace' && !input.value) {
          const index = active.positions.findIndex((pos) => positionKey(pos) === key);
          if (index > 0) cellMap.get(positionKey(active.positions[index - 1]))?.focus();
        }
      };
      board.appendChild(input);
      cellMap.set(`${row},${col}`, input);
    }
  }

  const keyboardPanel = container.querySelector<HTMLDetailsElement>('#crossword-keyboard')!;
  const keyboard = qwertyKeyboard((key) => {
    const first = active.positions[0];
    let input = selectedCell ?? cellMap.get(positionKey(first));
    if (!input || input.readOnly) return;
    if (key === 'BACKSPACE' && !input.value) {
      const index = active.positions.findIndex((pos) => cellMap.get(positionKey(pos)) === input);
      if (index <= 0) return;
      input = cellMap.get(positionKey(active.positions[index - 1]));
      if (!input || input.readOnly) return;
    }
    input.focus({ preventScroll: true });
    input.value = key === 'BACKSPACE' ? '' : key;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, { showEnter: false });
  keyboard.setAttribute('role', 'group');
  keyboard.querySelector('.key-backspace')?.setAttribute('aria-label', 'Backspace');
  keyboardPanel.appendChild(keyboard);
  keyboardPanel.addEventListener('toggle', () => {
    cellMap.forEach((input) => { input.inputMode = keyboardPanel.open ? 'none' : 'text'; });
  });

  // Render clues
  const acrossClues = grid.clues.filter((c) => c.direction === 'across');
  const downClues = grid.clues.filter((c) => c.direction === 'down');

  let cluesHtml = '<h3>Clues</h3>';
  if (acrossClues.length > 0) {
    cluesHtml += '<h4>Across</h4><ul>';
    for (const clue of acrossClues) {
      cluesHtml += `<li><button data-clue="${esc(clue.id)}">${clue.number} ${clue.picture ? `<span class="first-food-picture picture-${clue.picture}" role="img" aria-label="${esc(clue.clueText)}"></span>` : `Across: ${esc(clue.clueText)}`} (${clue.answer.length})</button></li>`;
    }
    cluesHtml += '</ul>';
  }
  if (downClues.length > 0) {
    cluesHtml += '<h4>Down</h4><ul>';
    for (const clue of downClues) {
      cluesHtml += `<li><button data-clue="${esc(clue.id)}">${clue.number} Down: ${esc(clue.clueText)} (${clue.answer.length})</button></li>`;
    }
    cluesHtml += '</ul>';
  }
  cluesEl.innerHTML = cluesHtml;
  highlightClue();

  const warmup = container.querySelector<HTMLFormElement>('#crossword-warmup');
  if (warmup) {
    warmup.onsubmit = event => {
      event.preventDefault();
      const answer = warmup.querySelector('input')!.value;
      warmup.querySelector('[role=status]')!.textContent = matchAnswer(answer, ['melk']).ok
        ? 'Correct. You can now try a picture row. This practice does not change the grid.'
        : 'Try M, E, L, K. You can edit the letters before checking again.';
    };
  }

  const checkBtn = document.getElementById('crossword-check') as HTMLButtonElement | null;
  const backBtn = document.getElementById('crossword-back') as HTMLButtonElement | null;

  cluesEl.querySelectorAll<HTMLButtonElement>('[data-clue]').forEach((button) => {
    button.onclick = () => {
      const clue = grid.clues.find((entry) => entry.id === button.dataset.clue);
      if (clue) selectClue(clue);
    };
  });
  function markSupported(): void {
    usedHelp = true;
    try { localStorage.setItem(supportKey, 'yes'); } catch { /* Current-round support is still tracked. */ }
  }
  container.querySelector<HTMLButtonElement>('#crossword-listen')?.addEventListener('click', () => {
    const error = () => { feedback.textContent = 'Clue audio unavailable. Use the clue above.'; };
    if (active.picture) {
      const match = Object.entries(FIRST_FOOD_SCENES).find(([, scene]) => scene.picture === active.picture);
      if (!match) return;
      markSupported();
      speak(active.answer, { clipUrl: FIRST_FOOD_AUDIO[match[0]], onError: error });
      return;
    }
    speak(active.clueText, { lang: grid.level === 'Pre-A1' || variant?.id === 'crossword-market-a1' ? 'en' : 'nl-NL', onError: error });
  });
  const hintBtn = container.querySelector<HTMLButtonElement>('#crossword-hint');
  const checkWordBtn = container.querySelector<HTMLButtonElement>('#crossword-check-word');
  function correctWord(clue: typeof active): boolean {
    const word = clue.positions.map((position) => answers[positionKey(position)] || '').join('');
    return matchAnswer(word, [clue.answer, ...clue.acceptedOrthography]).ok;
  }
  hintBtn?.addEventListener('click', () => {
    markSupported();
    feedback.textContent = `Clue ${active.number} starts with ${active.answer[0].toUpperCase()}.`;
  });
  checkWordBtn?.addEventListener('click', () => {
    markSupported();
    feedback.textContent = correctWord(active)
      ? `Clue ${active.number} is correct.`
      : `Clue ${active.number} needs another try. Your letters are still here.`;
  });

  checkBtn?.addEventListener('click', async () => {
    const complete = grid.clues.every(correctWord);
    if (!complete) {
      feedback.textContent = 'Some words are incomplete or incorrect. Your letters are still here.';
      return;
    }
    checkBtn.disabled = true;
    cellMap.forEach((input) => { input.readOnly = true; });
    const profileId = activeProfileId();
    try {
      await put('attempts', {
        attemptId: `crossword:${profileId}:${puzzleKey}`,
        profileId,
        gameId: 'crossword',
        variantId,
        outcome: 'completed',
        usedHelp,
        contentVersion: '4.6',
        score: grid.clues.length,
        occurredAt: Date.now(),
      });
    } catch {
      checkBtn.disabled = false;
      cellMap.forEach((input) => { input.readOnly = false; });
      feedback.textContent = 'The board is correct. Saving failed. Check again to retry.';
      return;
    }
    showTransfer();
  });

  function showTransfer(): void {
    if (!container.isConnected || slots.completed) return;
    slots.completed = true;
    keyboardPanel.hidden = true;
    direction.hidden = true;
    if (hintBtn) hintBtn.disabled = true;
    if (checkWordBtn) checkWordBtn.disabled = true;
    if (checkBtn) checkBtn.disabled = true;
    feedback.textContent = slots.dailyDate ? 'Daily Crossword complete.' : variant?.transfer ? 'Crossword complete.' : 'Crossword complete. Now order something at the counter.';
    cellMap.forEach((input) => { input.readOnly = true; input.classList.add('correct'); });

    if (slots.dailyDate) return;
    const transfer = container.querySelector<HTMLElement>('#crossword-transfer')!;
    if (variant?.transfer) {
      openGameTransfer(transfer, 'crossword', variant.transfer);
      return;
    }
    transfer.innerHTML = `
      <h3>At the counter</h3>
      <p lang="nl">Wat wilt u bestellen?</p>
      <form><label>${esc(MILK_ORDER_TASK.prompt)} <input required lang="nl" autocomplete="off"></label>
      <button type="submit">Check request</button></form>
      <p role="status"></p><div class="transfer-record"></div>
      ${pictureRound ? '<button class="btn btn-outline" data-screen="review">Open Review</button><button type="button" class="btn btn-outline" data-screen="walkthrough">Back to your first session</button>' : ''}
    `;
    const form = transfer.querySelector('form')!;
    const status = transfer.querySelector<HTMLElement>('[role=status]')!;
    const answer = form.querySelector('input')!;
    const submit = form.querySelector('button')!;
    const profileId = activeProfileId();
    const transferId = `crossword:${profileId}:${puzzleKey}:first-milk-request`;
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const result = gradeTask(MILK_ORDER_TASK, answer.value);
      if (result.outcome === 'miss') {
        status.textContent = 'Try asking for one bottle of milk.';
        return;
      }
      if (!pictureRound) {
        status.textContent = 'The cashier has your order.';
        return;
      }
      submit.disabled = true;
      try {
        await recordWrittenPractice(profileId, LESSONS['00D-A'], MILK_ORDER_TASK, transferId, result.outcome, answer.value, 'game');
        answer.readOnly = true;
        status.textContent = 'The cashier has your order. A different milk request will be ready for review tomorrow.';
      } catch {
        submit.disabled = false;
        status.textContent = 'The request was correct. Saving failed. Try again.';
      }
    };
    if (pictureRound) {
      void get('attempts', transferId).then((previous) => {
        if (!previous || !transfer.isConnected) return;
        submit.disabled = true;
        answer.readOnly = true;
        status.textContent = 'Your request was saved. Open Review to see when the next practice is due.';
      }).catch(() => {});
    }
    mountRecording(transfer.querySelector<HTMLElement>('.transfer-record')!, MILK_MEDIA.phrase, MILK_MEDIA.reference);
  }

  if (pictureRound || variant?.transfer) {
    const completionId = `crossword:${activeProfileId()}:${puzzleKey}`;
    void get('attempts', completionId).then((completed) => {
      if (completed) showTransfer();
    }).catch(() => {});
  }

  backBtn?.addEventListener('click', () => {
    onComplete({ gameId: 'crossword', score: slots.completed ? grid.clues.length : 0, completed: !!slots.completed });
  });
}
