// src/games/railway-renderer.ts — §5.1 Game 01 Railway Adventure renderer
// Continuous train motion along SVG path segments, die rolling, board visualization

import { GameState } from './engine';
import { RAILWAY_STOPS, RAILWAY_BRANCHES, evaluateAnswer, moveTrain, commitPosition, checkWin, railwayFinish } from './railway';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

let animationFrame: number | null = null;
let currentSession: GameState | null = null;

export function renderRailwayGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  currentSession = state;
  const level = (state.boardSlots as any).level || 'A1';
  const currentStop = (state.boardSlots as any).currentStop || 1;

  container.innerHTML = `
    <div class="railway-game" role="region" aria-label="Railway Adventure">
      <div class="railway-header">
        <h2>Railway Adventure</h2>
        <div class="railway-status">Stop <span id="rail-current-stop">${currentStop}</span> of ${railwayFinish(state)}</div>
      </div>

      <div class="railway-board" id="railway-board">
        <svg id="rail-svg" viewBox="${railwayFinish(state) === 10 ? '0 390 660 220' : '0 0 660 630'}" width="100%" height="auto" aria-label="Railway board with ${railwayFinish(state)} stops" role="img">
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#D46739" />
            </marker>
          </defs>
        </svg>
      </div>

      <div class="railway-controls">
        <button class="btn btn-primary" id="rail-roll-die">Roll the die</button>
        <div class="railway-die" id="rail-die" aria-live="polite">?</div>
      </div>

      <div class="railway-challenge" id="railway-challenge" style="display:none">
        <h3>Challenge at stop <span id="rail-challenge-stop"></span></h3>
        <p id="rail-challenge-text"></p>
        <div id="rail-challenge-input"></div>
        <button class="btn btn-primary" id="rail-confirm-answer">Confirm answer</button>
        <div id="rail-challenge-feedback" class="feedback" style="margin-top:1rem"></div>
      </div>

      <div class="railway-result" id="railway-result" style="display:none">
        <h2>Game Complete</h2>
        <p id="rail-result-text"></p>
        <button class="btn btn-primary" id="rail-play-again">Play again</button>
        <button class="btn btn-outline" id="rail-back-to-games">Back to games</button>
      </div>
    </div>
  `;

  drawBoard(railwayFinish(state));
  setupControls(state, onComplete);
}

function drawBoard(finish: number): void {
  const svg = document.getElementById('rail-svg') as SVGSVGElement | null;
  if (!svg) return;

  // Clear existing content (except defs)
  const defs = svg.querySelector('defs');
  svg.innerHTML = '';
  if (defs) svg.appendChild(defs);

  // Draw track path (serpentine through all 30 stops)
  const pathData = buildTrackPath(finish);
  const track = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  track.setAttribute('d', pathData);
  track.setAttribute('fill', 'none');
  track.setAttribute('stroke', '#5D4037');
  track.setAttribute('stroke-width', '6');
  track.setAttribute('stroke-linecap', 'round');
  track.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(track);

  // Draw gravel underlay
  const gravel = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  gravel.setAttribute('d', pathData);
  gravel.setAttribute('fill', 'none');
  gravel.setAttribute('stroke', '#8D6E63');
  gravel.setAttribute('stroke-width', '44');
  gravel.setAttribute('stroke-linecap', 'round');
  gravel.setAttribute('stroke-linejoin', 'round');
  svg.insertBefore(gravel, track);

  // Draw stops
  RAILWAY_STOPS.slice(0, finish).forEach((stop) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', stop.x.toString());
    circle.setAttribute('cy', stop.y.toString());
    circle.setAttribute('r', '27');
    circle.setAttribute('fill', '#FFFCF6');
    circle.setAttribute('stroke', '#5D4037');
    circle.setAttribute('stroke-width', '3');
    circle.setAttribute('class', 'rail-stop');
    circle.setAttribute('data-stop', stop.id.toString());
    circle.setAttribute('tabindex', '0');
    circle.setAttribute('role', 'button');
    circle.setAttribute('aria-label', `Stop ${stop.id}`);

    const number = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    number.setAttribute('x', stop.x.toString());
    number.setAttribute('y', (stop.y + 5).toString());
    number.setAttribute('text-anchor', 'middle');
    number.setAttribute('fill', '#163C4A');
    number.setAttribute('font-size', '14');
    number.setAttribute('font-weight', '700');
    number.textContent = stop.id.toString();

    svg.appendChild(circle);
    svg.appendChild(number);

    // Draw branch indicators
    const branch = Object.values(RAILWAY_BRANCHES).find((b: any) => b.from === stop.id && b.to <= finish);
    if (branch) {
      const branchLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      branchLabel.setAttribute('x', stop.x.toString());
      branchLabel.setAttribute('y', (stop.y - 35).toString());
      branchLabel.setAttribute('text-anchor', 'middle');
      branchLabel.setAttribute('fill', branch.type === 'shortcut' ? '#176E6A' : '#D46739');
      branchLabel.setAttribute('font-size', '10');
      branchLabel.setAttribute('font-weight', '700');
      branchLabel.textContent = branch.type === 'shortcut' ? 'Shortcut' : 'Practice route';
      svg.appendChild(branchLabel);
    }
  });
}

function buildTrackPath(finish: number): string {
  let d = '';
  RAILWAY_STOPS.slice(0, finish).forEach((stop, index) => {
    if (index === 0) {
      d += `M${stop.x} ${stop.y} `;
    } else {
      d += `L${stop.x} ${stop.y} `;
    }
  });
  return d;
}

function setupControls(state: GameState, onComplete: (result: any) => void): void {
  const rollBtn = document.getElementById('rail-roll-die') as HTMLButtonElement | null;
  const die = document.getElementById('rail-die') as HTMLDivElement | null;
  const challengeDiv = document.getElementById('railway-challenge') as HTMLDivElement | null;
  const resultDiv = document.getElementById('railway-result') as HTMLDivElement | null;
  const confirmBtn = document.getElementById('rail-confirm-answer') as HTMLButtonElement | null;
  const challengeText = document.getElementById('rail-challenge-text') as HTMLParagraphElement | null;
  const challengeInput = document.getElementById('rail-challenge-input') as HTMLDivElement | null;
  const feedbackDiv = document.getElementById('rail-challenge-feedback') as HTMLDivElement | null;

  let currentRoll = 0;

  // BUG-09: separate guards — motionToken guards movement, attemptId guards answer submission
  const isMotionActive = (): boolean => !!currentSession?.motionToken;
  const isAnswerLocked = (): boolean => !!currentSession?.attemptId;

  rollBtn?.addEventListener('click', () => {
    if (isMotionActive() || !currentSession || currentSession.phase !== 'ready') return;

    currentRoll = Math.floor(Math.random() * 4) + 1; // die 1-4 for short sessions
    if (die) die.textContent = currentRoll.toString();
    if (rollBtn) rollBtn.disabled = true;

    // Set motion token before animating (BUG-09: motionToken separate from answer lock)
    currentSession.motionToken = `motion_${Date.now()}`;
    currentSession.animationIntent = currentSession.motionToken;

    animateDie().then(() => {
      if (currentSession) executeMove(currentSession, currentRoll);
    });
  });

  confirmBtn?.addEventListener('click', () => {
    // BUG-09: answer submission has its own guard (attemptId), not motionToken
    if (isAnswerLocked() || !currentSession) return;
    const input = challengeInput?.querySelector('input, textarea') as HTMLInputElement | null;
    if (!input) return;

    // Set attempt idempotency key before evaluating (BUG-09)
    currentSession.attemptId = `attempt_${Date.now()}`;
    confirmBtn.disabled = true;

    const level = (currentSession.boardSlots as any).level;
    const result = evaluateAnswer(input.value, level);
    feedbackDiv!.innerHTML = `
      <div class="${result.ok ? 'feedback ok' : 'feedback miss'}">
        <span class="feedback-tag">${result.ok ? 'Correct' : 'Not yet'}</span>
        <p>${esc(result.msg)}</p>
      </div>
    `;
    feedbackDiv!.style.display = 'block';

    if (result.ok) {
      setTimeout(() => {
        if (currentSession) {
          currentSession.attemptId = null; // release answer lock
          advanceAfterCorrect(currentSession);
        }
        const container = document.querySelector('.railway-game') as HTMLElement | null;
        if (container && currentSession) {
          renderRailwayGame(container, currentSession, onComplete);
        }
      }, 1500);
    } else {
      setTimeout(() => {
        if (currentSession) currentSession.attemptId = null; // release answer lock on retry
        confirmBtn.disabled = false;
      }, 1500);
    }
  });

  document.getElementById('rail-play-again')?.addEventListener('click', () => {
    location.reload();
  });
  document.getElementById('rail-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'railway', score: 0, completed: false });
  });
}

function animateDie(): Promise<void> {
  return new Promise((resolve) => {
    let frames = 0;
    const die = document.getElementById('rail-die') as HTMLDivElement | null;
    const interval = setInterval(() => {
      frames++;
      if (die) die.textContent = (Math.floor(Math.random() * 4) + 1).toString();
      if (frames >= 8) {
        clearInterval(interval);
        resolve();
      }
    }, 100);
  });
}

function executeMove(state: GameState, roll: number): void {
  const { newState, candidateStop, branch } = moveTrain(state, roll);
  currentSession = newState;

  const currentStop = (state.boardSlots as any).currentStop || 1;
  const stopEl = document.querySelector(`.rail-stop[data-stop="${currentStop}"]`) as SVGCircleElement | null;
  const targetStop = document.querySelector(`.rail-stop[data-stop="${candidateStop}"]`) as SVGCircleElement | null;

  if (stopEl && targetStop) {
    animateTrainMove(stopEl, targetStop, () => {
      // Arrived at candidate stop
      if (currentSession) {
        (currentSession.boardSlots as any).currentStop = candidateStop;
        const stopDisplay = document.getElementById('rail-current-stop') as HTMLSpanElement | null;
        if (stopDisplay) stopDisplay.textContent = candidateStop.toString();

        // Check for branch
        if (branch) {
          if (branch.type === 'shortcut') {
            announce(`Shortcut unlocked! Moving to stop ${branch.to}.`);
            if (currentSession) {
              (currentSession.boardSlots as any).currentStop = branch.to;
              const stopDisplay2 = document.getElementById('rail-current-stop') as HTMLSpanElement | null;
              if (stopDisplay2) stopDisplay2.textContent = branch.to.toString();
            }
          } else if (branch.type === 'retry') {
            announce(`Practice route: moving to stop ${branch.to}.`);
            if (currentSession) {
              (currentSession.boardSlots as any).currentStop = branch.to;
              const stopDisplay2 = document.getElementById('rail-current-stop') as HTMLSpanElement | null;
              if (stopDisplay2) stopDisplay2.textContent = branch.to.toString();
            }
          }
        }

        // Check win
        if (currentSession && checkWin(currentSession)) {
          showGameComplete(currentSession);
          return;
        }

        // Present challenge
        if (currentSession) presentChallenge(currentSession, candidateStop);
      }
    });
  }
}

function animateTrainMove(fromEl: SVGCircleElement, toEl: SVGCircleElement, onComplete: () => void): void {
  const fromX = parseFloat(fromEl.getAttribute('cx') || '0');
  const fromY = parseFloat(fromEl.getAttribute('cy') || '0');
  const toX = parseFloat(toEl.getAttribute('cx') || '0');
  const toY = parseFloat(toEl.getAttribute('cy') || '0');

  // Create train element
  const svg = document.getElementById('rail-svg') as SVGSVGElement | null;
  if (!svg) {
    onComplete();
    return;
  }
  const train = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  train.setAttribute('cx', fromX.toString());
  train.setAttribute('cy', fromY.toString());
  train.setAttribute('r', '12');
  train.setAttribute('fill', '#D46739');
  train.setAttribute('class', 'rail-train');
  svg.appendChild(train);

  const duration = 750; // ms per segment
  const startTime = performance.now();

  function animate(currentTime: number): void {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-in-out
    const eased = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;

    const x = fromX + (toX - fromX) * eased;
    const y = fromY + (toY - fromY) * eased;

    train.setAttribute('cx', x.toString());
    train.setAttribute('cy', y.toString());

    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate);
    } else {
      if (svg) svg.removeChild(train);
      if (currentSession) currentSession.motionToken = null; // BUG-09: clear motion token when movement ends
      onComplete();
    }
  }

  animationFrame = requestAnimationFrame(animate);
}

function presentChallenge(state: GameState, stop: number): void {
  const challengeDiv = document.getElementById('railway-challenge') as HTMLDivElement | null;
  const challengeText = document.getElementById('rail-challenge-text') as HTMLParagraphElement | null;
  const challengeInput = document.getElementById('rail-challenge-input') as HTMLDivElement | null;
  const confirmBtn = document.getElementById('rail-confirm-answer') as HTMLButtonElement | null;
  const feedbackDiv = document.getElementById('rail-challenge-feedback') as HTMLDivElement | null;
  const rollBtn = document.getElementById('rail-roll-die') as HTMLButtonElement | null;

  if (rollBtn) rollBtn.disabled = true;
  if (challengeDiv) challengeDiv.style.display = 'block';
  if (feedbackDiv) feedbackDiv.style.display = 'none';
  if (confirmBtn) confirmBtn.disabled = false;

  const level = (state.boardSlots as any).level || 'A1';
  const pools: Record<string, Array<{ p: string; a: string[]; hint: string }>> = {
    'Pre-A1': [{ p: 'Select the train.', a: ['train', 'de trein'], hint: 'The train goes on tracks.' }],
    'A1': [
      { p: 'What time does the train leave? Half drie.', a: ['half drie', '14:30', '2:30'], hint: 'Half drie = 2:30.' },
      { p: 'Which platform? Platform four.', a: ['spoor vier', 'platform 4'], hint: 'Spoor = track/platform.' },
    ],
    'A2': [{ p: 'The train leaves from track five instead of track three.', a: ['spoor vijf', 'track five'], hint: 'Niet ... maar ... contrast.' }],
    'B1': [{ p: 'Explain why the train is delayed.', a: ['vertraging', 'dure'], hint: 'Explain the delay.' }],
    'B2': [{ p: 'Compare routes to Utrecht.', a: ['route', 'spoor'], hint: 'Compare routes.' }],
  };
  const pool = pools[level as keyof typeof pools] || pools['A1'];
  const q = pool[Math.floor(Math.random() * pool.length)];

  const stopDisplay = document.getElementById('rail-challenge-stop') as HTMLSpanElement | null;
  if (stopDisplay) stopDisplay.textContent = stop.toString();
  if (challengeText) challengeText.textContent = q.p;

  challengeInput!.innerHTML = `
    <input type="text" id="rail-answer-input" placeholder="Type your answer in Dutch" class="lesson-input" lang="nl" />
  `;
  if (confirmBtn) confirmBtn.textContent = 'Confirm answer';

  const input = document.getElementById('rail-answer-input') as HTMLInputElement | null;
  input?.focus();

  // Attach confirm listener
  if (confirmBtn) {
    confirmBtn.onclick = () => {
    const val = input?.value || '';
    const r = evaluateAnswer(val, level);
    feedbackDiv!.innerHTML = `
      <div class="${r.ok ? 'feedback ok' : 'feedback miss'}">
        <span class="feedback-tag">${r.ok ? 'Correct' : 'Not yet'}</span>
        <p>${esc(r.msg)}</p>
      </div>
    `;
    feedbackDiv!.style.display = 'block';

    if (r.ok) {
      if (confirmBtn) confirmBtn.disabled = true;
      setTimeout(() => {
        if (currentSession) {
          advanceAfterCorrect(currentSession);
        }
      }, 1500);
    }
    };
  }
}

function advanceAfterCorrect(state: GameState): void {
  const committed = commitPosition(state, 'independent');
  currentSession = committed;

  if (checkWin(committed)) {
    showGameComplete(committed);
    return;
  }

  // Roll again for next turn
  setTimeout(() => {
    const rollBtn = document.getElementById('rail-roll-die') as HTMLButtonElement | null;
    const challengeDiv = document.getElementById('railway-challenge') as HTMLDivElement | null;
    if (rollBtn) rollBtn.disabled = false;
    if (challengeDiv) challengeDiv.style.display = 'none';
  }, 500);
}

function showGameComplete(state: GameState): void {
  const challengeDiv = document.getElementById('railway-challenge') as HTMLDivElement | null;
  const rollBtn = document.getElementById('rail-roll-die') as HTMLButtonElement | null;
  const resultDiv = document.getElementById('railway-result') as HTMLDivElement | null;
  const resultText = document.getElementById('rail-result-text') as HTMLParagraphElement | null;
  if (challengeDiv) challengeDiv.style.display = 'none';
  if (rollBtn) rollBtn.disabled = true;
  if (resultDiv) resultDiv.style.display = 'block';
  if (resultText) resultText.textContent = 'You reached Centraal Station! Journey complete.';
  announce('Game complete. You reached the destination.');
}
