import { roundProgress } from './round-progress';
// src/games/detective-renderer.ts — Game 10 Detective Adventure renderer
// §5.10: cases with clues, evidence board, hypothesis, deduction

import { GameState } from './engine';
import {
  DETECTIVE_CASES,
  DetectiveCase,
  createDetectiveState,
  evaluateDetectiveAnswer,
  getCurrentCase,
} from './detective';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderDetectiveGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress(`detective:${getCurrentCase(state)?.caseId ?? 'default'}`, slots, ['pinnedEvidence', 'selectedHypothesis', 'score']);
  let pinnedEvidence: string[] = slots.pinnedEvidence ?? [];
  let selectedHypothesis: string | null = slots.selectedHypothesis ?? null;
  let score: number = slots.score ?? 0;

  const caseData = getCurrentCase(state);

  container.innerHTML = `
    <div class="detective-game" role="region" aria-label="Detective Adventure">
      <div class="detective-header">
        <h2>Detective Adventure</h2>
        <div class="detective-case-title">${esc(caseData?.title || 'Case')}</h2>
      </div>

      <div class="detective-layout">
        <div class="detective-case-view" id="detective-case-view">
          <h3 id="detective-case-desc">${esc(caseData?.description || '')}</h3>
          <div class="detective-clues" id="detective-clues"></div>
        </div>

        <div class="detective-evidence-board" id="detective-evidence-board" role="region" aria-label="Evidence board">
          <h3>Evidence Board</h3>
          <div class="evidence-pinned" id="evidence-pinned"></div>
          <div class="evidence-hypothesis">
            <h4>Your conclusion</h4>
            <select id="detective-hypothesis" class="house-select"></select>
          </div>
        </div>
      </div>

      <div class="detective-controls" id="detective-controls">
        <button class="btn btn-primary" id="detective-submit" disabled>Submit conclusion</button>
        <button class="btn btn-outline" id="detective-hint">Hint</button>
      </div>

      <div id="detective-feedback" class="feedback" aria-live="polite"></div>

      <div class="detective-result" id="detective-result" style="display:none">
        <h2 id="detective-result-title"></h2>
        <p id="detective-result-text"></p>
        <button class="btn btn-primary" id="detective-play-again">Play again</button>
        <button class="btn btn-outline" id="detective-back-to-games">Try a new situation</button>
      </div>
    </div>
  `;

  const cluesEl = document.getElementById('detective-clues') as HTMLElement | null;
  const pinnedEl = document.getElementById('evidence-pinned') as HTMLElement | null;
  const hypothesisSelect = document.getElementById('detective-hypothesis') as HTMLSelectElement | null;
  const submitBtn = document.getElementById('detective-submit') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('detective-hint') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('detective-feedback')!;
  const resultDiv = document.getElementById('detective-result') as HTMLElement | null;
  const resultTitle = document.getElementById('detective-result-title') as HTMLElement | null;
  const resultText = document.getElementById('detective-result-text') as HTMLElement | null;

  function renderClues(): void {
    if (!cluesEl || !caseData) return;
    cluesEl.innerHTML = '<h4>Clues</h4>';
    for (const clue of caseData.clues) {
      const card = document.createElement('div');
      card.className = `detective-clue-card ${pinnedEvidence.includes(clue.id) ? 'pinned' : ''}`;
      card.innerHTML = `
        <div class="clue-source">${esc(clue.source)}</div>
        <p lang="${clue.medium === 'audio' ? 'nl' : ''}">${esc(clue.prompt)}</p>
        <button class="btn btn-outline clue-pin" data-clue="${clue.id}">
          ${pinnedEvidence.includes(clue.id) ? 'Unpin' : 'Pin evidence'}
        </button>
      `;
      card.querySelector('.clue-pin')?.addEventListener('click', () => {
        if (pinnedEvidence.includes(clue.id)) {
          pinnedEvidence = pinnedEvidence.filter((id) => id !== clue.id);
        } else {
          pinnedEvidence.push(clue.id);
        }
        slots.pinnedEvidence = pinnedEvidence;
        progress.save();
        renderClues();
        renderEvidenceBoard();
        updateSubmitState();
        speak(clue.prompt, { lang: 'nl-NL', speed: 0.8 });
      });
      cluesEl.appendChild(card);
    }
  }

  function renderEvidenceBoard(): void {
    if (!pinnedEl || !caseData) return;
    pinnedEl.innerHTML = '';
    for (const id of pinnedEvidence) {
      const clue = caseData.clues.find((c) => c.id === id);
      if (clue) {
        const el = document.createElement('div');
        el.className = 'evidence-item';
        el.textContent = clue.prompt;
        pinnedEl.appendChild(el);
      }
    }
  }

  function renderHypotheses(): void {
    if (!hypothesisSelect || !caseData) return;
    hypothesisSelect.innerHTML = '<option value="">Choose a conclusion...</option>';
    for (const hyp of caseData.hypotheses) {
      const opt = document.createElement('option');
      opt.value = hyp;
      opt.textContent = hyp;
      if (selectedHypothesis === hyp) opt.selected = true;
      hypothesisSelect.appendChild(opt);
    }
    hypothesisSelect.addEventListener('change', () => {
      selectedHypothesis = hypothesisSelect.value || null;
      slots.selectedHypothesis = selectedHypothesis;
      progress.save();
      updateSubmitState();
    });
  }

  function updateSubmitState(): void {
    if (submitBtn) {
      submitBtn.disabled = score > 0 || !selectedHypothesis || pinnedEvidence.length === 0;
    }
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

  function showResult(ok: boolean): void {
    if (resultDiv) resultDiv.style.display = 'block';
    if (resultTitle) resultTitle.textContent = ok ? 'Case solved!' : 'Case not solved';
    if (resultText && caseData) {
      resultText.textContent = ok
        ? `Correct. ${caseData.solution} Rubric: ${caseData.rubric}`
        : `Not supported by evidence. Review the clues and try again.`;
    }
    announce(ok ? 'Case solved correctly.' : 'Conclusion not supported. Try again.');
  }

  submitBtn?.addEventListener('click', () => {
    if (!caseData || !selectedHypothesis) return;

    hideFeedback();
    submitBtn.disabled = true;

    const result = evaluateDetectiveAnswer(state, selectedHypothesis, pinnedEvidence);

    if (result.ok) {
      progress.save();
      showFeedback(result.msg, 'ok');
      score = (state.boardSlots as any).score;
      setTimeout(() => {
          if (!submitBtn?.isConnected) return;
        showResult(true);
      }, 1500);
    } else {
      showFeedback(result.msg, 'miss');
      submitBtn.disabled = false;
    }
  });

  hintBtn?.addEventListener('click', () => {
    if (!caseData) return;
    const missing = caseData.requiredEvidenceIds.filter((id) => !pinnedEvidence.includes(id));
    if (missing.length > 0) {
      const clue = caseData.clues.find((c) => c.id === missing[0]);
      showFeedback(`Hint: You still need evidence from: ${clue ? clue.source : 'an unknown source'}.`, 'miss');
    } else {
      showFeedback('Hint: Review all pinned evidence and choose the hypothesis that matches.', 'miss');
    }
  });

  document.getElementById('detective-play-again')?.addEventListener('click', () => {
    if (caseData) {
      progress.reset();
      const newState = createDetectiveState(caseData.caseId);
      renderDetectiveGame(container, newState, onComplete);
    }
  });
  document.getElementById('detective-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'detective', score, completed: score > 0 });
  });

  renderClues();
  renderEvidenceBoard();
  renderHypotheses();
  if (score > 0) showResult(true);
  else updateSubmitState();
}
