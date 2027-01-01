import { roundProgress } from './round-progress';
// src/games/story-renderer.ts — Game 11 Story Builder renderer
// §5.11: sentence chips, story sequence, message repair

import { GameState } from './engine';
import {
  STORY_SENTENCES,
  StorySentence,
  createStoryState,
  evaluateStoryAnswer,
  getCurrentStorySentence,
  shuffleStoryWords,
} from './story';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderStoryGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress('story', slots, ['currentSentenceIndex', 'score', 'completed']);
  let currentSentenceIndex: number = slots.currentSentenceIndex ?? 0;
  let selectedWords: string[] = slots.selectedWords ?? [];
  let score: number = slots.score ?? 0;

  const sentence = getCurrentStorySentence(state);

  container.innerHTML = `
    <div class="story-game" role="region" aria-label="Story Builder">
      <div class="story-header">
        <h2>Story Builder</h2>
        <div class="story-score">
          <span id="story-score">${score}</span> / <span id="story-total">${STORY_SENTENCES.length}</span>
        </div>
      </div>

      <div class="story-sentence-view" id="story-sentence-view">
        <h3 id="story-instr-dutch" lang="nl"></h3>
        <p id="story-instr-meaning"></p>
        <button type="button" class="btn btn-outline" id="story-listen">Listen to the model</button>
        <ol id="story-scenes" aria-label="Completed scenes"></ol>
        <div class="story-word-tray" id="story-word-tray" role="region" aria-label="Word chips"></div>
        <div class="story-sentence-row" id="story-sentence-row" role="region" aria-label="Your sentence">
          <p class="row-placeholder">Drag or tap chips to build the sentence</p>
        </div>
      </div>

      <div class="story-controls" id="story-controls">
        <button class="btn btn-outline" id="story-clear">Clear</button>
        <button class="btn btn-primary" id="story-confirm" disabled>Confirm</button>
        <button class="btn btn-outline" id="story-hint">Hint</button>
      </div>

      <div id="story-feedback" class="feedback" aria-live="polite"></div>

      <div class="story-result" id="story-result" style="display:none">
        <h2>Story complete!</h2>
        <p id="story-result-text"></p>
        <button class="btn btn-primary" id="story-play-again">Play again</button>
        <button class="btn btn-outline" id="story-back-to-games">Try a new situation</button>
      </div>
    </div>
  `;

  const wordTray = document.getElementById('story-word-tray') as HTMLElement | null;
  const sentenceRow = document.getElementById('story-sentence-row') as HTMLElement | null;
  const confirmBtn = document.getElementById('story-confirm') as HTMLButtonElement | null;
  const clearBtn = document.getElementById('story-clear') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('story-hint') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('story-feedback')!;
  const resultDiv = document.getElementById('story-result') as HTMLElement | null;
  const resultText = document.getElementById('story-result-text') as HTMLElement | null;
  const scoreEl = document.getElementById('story-score') as HTMLElement | null;

  let chipsEl: Record<string, HTMLElement> = {};

  function renderSentence(): void {
    const current = getCurrentStorySentence(state);
    if (!current) {
      showResult();
      return;
    }
    currentSentenceIndex = (state.boardSlots as any).currentSentenceIndex;
    if (scoreEl) scoreEl.textContent = String(score);

    // Speak the target sentence
    speak(current.dutch, { lang: 'nl-NL', speed: 0.9, onEnd: () => {
      announce('Target sentence spoken.');
    } });

    // Shuffle and render word chips
    if (wordTray) {
      wordTray.innerHTML = '';
      const shuffled = shuffleStoryWords(current.words);
      selectedWords = [];
      chipsEl = {};
      for (const chip of shuffled) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-outline story-chip';
        btn.textContent = chip.text;
        btn.dataset.id = chip.id;
        btn.addEventListener('click', () => {
          if (selectedWords.includes(chip.id)) {
            selectedWords = selectedWords.filter((id) => id !== chip.id);
            btn.classList.remove('selected');
          } else {
            selectedWords.push(chip.id);
            btn.classList.add('selected');
          }
          updateSentenceRow();
          updateConfirmState();
        });
        chipsEl[chip.id] = btn;
        wordTray.appendChild(btn);
      }
    }

    if (sentenceRow) sentenceRow.innerHTML = '<p class="row-placeholder">Drag or tap chips to build the sentence</p>';
    updateConfirmState();
  }

  function updateSentenceRow(): void {
    if (!sentenceRow) return;
    sentenceRow.innerHTML = '';
    if (selectedWords.length === 0) {
      sentenceRow.innerHTML = '<p class="row-placeholder">Drag or tap chips to build the sentence</p>';
      return;
    }
    const sentenceText = selectedWords.map((id) => {
      const chip = Object.values(chipsEl).find((el) => el.dataset.id === id);
      return chip?.textContent || '';
    }).join(' ');
    const p = document.createElement('p');
    p.className = 'row-built';
    p.textContent = sentenceText;
    sentenceRow.appendChild(p);
  }

  function updateConfirmState(): void {
    if (confirmBtn) confirmBtn.disabled = selectedWords.length === 0;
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

  function renderScenes(): void {
    const list = container.querySelector('#story-scenes')!;
    list.replaceChildren(...STORY_SENTENCES.slice(0, currentSentenceIndex).map(scene => {
      const item = document.createElement('li');
      item.lang = 'nl';
      item.textContent = scene.dutch;
      return item;
    }));
  }

  container.querySelector<HTMLButtonElement>('#story-listen')!.onclick = () => {
    const scene = getCurrentStorySentence(state);
    if (scene) speak(scene.dutch, { onError: () => showFeedback('Audio unavailable. Read the scene and build the sentence.', 'miss') });
  };

  function showResult(): void {
    if (resultDiv) resultDiv.style.display = 'block';
    if (resultText) resultText.textContent = `You built ${score} of ${STORY_SENTENCES.length} sentences. Story complete!`;
    announce(`Story complete. ${score} of ${STORY_SENTENCES.length} sentences correct.`);
  }

  confirmBtn?.addEventListener('click', () => {
    const current = getCurrentStorySentence(state);
    if (!current) return;

    hideFeedback();
    confirmBtn.disabled = true;

    const sentenceText = selectedWords.map((id) => {
      const chip = Object.values(chipsEl).find((el) => el.dataset.id === id);
      return chip?.textContent || '';
    }).join(' ');

    const result = evaluateStoryAnswer(state, sentenceText);

    if (result.ok) {
      progress.save();
      showFeedback(result.msg, 'ok');
      score = (state.boardSlots as any).score;
      currentSentenceIndex = (state.boardSlots as any).currentSentenceIndex;
      renderScenes();

      if (currentSentenceIndex >= STORY_SENTENCES.length) {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          showResult();
        }, 1500);
      } else {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          hideFeedback();
          confirmBtn.disabled = false;
          renderSentence();
        }, 1500);
      }
    } else {
      showFeedback(result.msg, 'miss');
      confirmBtn.disabled = false;
    }
  });

  clearBtn?.addEventListener('click', () => {
    selectedWords = [];
    document.querySelectorAll('.story-chip').forEach((el) => el.classList.remove('selected'));
    updateSentenceRow();
    updateConfirmState();
  });

  hintBtn?.addEventListener('click', () => {
    const current = getCurrentStorySentence(state);
    if (current) showFeedback(`Hint: ${current.hint}.`, 'miss');
  });

  document.getElementById('story-play-again')?.addEventListener('click', () => {
    progress.reset();
    const newState = createStoryState();
    renderStoryGame(container, newState, onComplete);
  });
  document.getElementById('story-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'story', score, completed: currentSentenceIndex >= STORY_SENTENCES.length });
  });

  renderScenes();
  if (currentSentenceIndex >= STORY_SENTENCES.length) showResult();
  else renderSentence();
}
