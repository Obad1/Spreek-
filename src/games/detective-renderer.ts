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
            <label for="detective-hypothesis">Your conclusion</label>
            <select id="detective-hypothesis"></select>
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
      const pinned = pinnedEvidence.includes(clue.id);
      const iconPath = clue.medium === 'audio'
        ? 'M4 10h4l5-4v12l-5-4H4zm12-1a5 5 0 0 1 0 6m3-9a8 8 0 0 1 0 12'
        : 'M5 3h14v18H5zm3 5h8m-8 4h8m-8 4h5';
      card.className = 'detective-clue-card';
      card.innerHTML = `
        <div class="clue-source">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPath}"/></svg>
          ${esc(clue.source)}
        </div>
        <p lang="nl">${esc(clue.prompt)}</p>
        <div class="detective-clue-actions">
          <button type="button" class="btn btn-outline clue-pin" data-clue="${clue.id}" aria-pressed="${pinned}">Pin evidence</button>
          ${clue.medium === 'audio' ? '<button type="button" class="btn btn-outline clue-listen">Listen</button>' : ''}
        </div>
        <p class="clue-audio-status" role="status"></p>
      `;
      const pin = card.querySelector<HTMLButtonElement>('.clue-pin')!;
      card.querySelector('.clue-listen')?.addEventListener('click', () => {
        const status = card.querySelector('.clue-audio-status')!;
        status.textContent = '';
        speak(clue.prompt, {
          speed: 0.8,
          onError: () => { status.textContent = 'Dutch audio is unavailable. You can read the clue above.'; },
        });
      });
      pin.addEventListener('click', () => {
        if (pinnedEvidence.includes(clue.id)) {
          pinnedEvidence = pinnedEvidence.filter((id) => id !== clue.id);
        } else {
          pinnedEvidence.push(clue.id);
        }
        slots.pinnedEvidence = pinnedEvidence;
        progress.save();
        pin.setAttribute('aria-pressed', String(pinnedEvidence.includes(clue.id)));
        renderEvidenceBoard();
        updateSubmitState();
      });
      cluesEl.appendChild(card);
    }
  }

  function renderEvidenceBoard(): void {
    if (!pinnedEl || !caseData) return;
    pinnedEl.innerHTML = pinnedEvidence.length ? '' : '<p>Pin a clue to keep it here while you decide.</p>';
    for (const id of pinnedEvidence) {
      const clue = caseData.clues.find((c) => c.id === id);
      if (clue) {
        const el = document.createElement('div');
        el.className = 'evidence-item';
        el.innerHTML = `<strong>${esc(clue.source)}</strong><p lang="nl">${esc(clue.prompt)}</p>`;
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
