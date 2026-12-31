// src/games/railway-renderer.ts — §5.1 Game 01 Railway Adventure renderer
// Continuous train motion along SVG path segments, die rolling, board visualization

import { profileKey } from '../data/profile';
import { GameState } from './engine';
import { RAILWAY_STOPS, RAILWAY_BRANCHES, moveTrain, railwayFinish } from './railway';
import { matchAnswer } from '../types';
import { speak } from '../media/audio';

const departures = [
  { terminal: 'Utrecht', announcement: 'De trein naar Utrecht vertrekt om half drie van spoor vier.', field: 'Which platform?', answers: ['spoor vier', 'vier', '4'] },
  { terminal: 'Leiden', announcement: 'De trein naar Leiden vertrekt niet van spoor twee, maar van spoor zes.', field: 'Which platform should you go to?', answers: ['spoor zes', 'zes', '6'] },
  { terminal: 'Gouda', announcement: 'De trein naar Gouda vertrekt om tien uur van spoor één.', field: 'What time does it leave? Enter the time in digits.', answers: ['10:00', '10'] },
  { terminal: 'Delft', announcement: 'De trein naar Delft vertrekt niet van spoor drie, maar van spoor vijf.', field: 'Which new platform should you go to?', answers: ['spoor vijf', 'vijf', '5'] },
] as const;

interface RailDraft {
  stop: number;
  turn: number;
  roll: number | null;
  transfer: boolean;
}

export function renderRailwayGame(container: HTMLElement, state: GameState, onComplete: (result: unknown) => void): void {
  const finish = railwayFinish(state);
  const key = profileKey(`railway:${finish}`);
  const fresh = (): RailDraft => ({ stop: 1, turn: 0, roll: null, transfer: false });
  let route = fresh();
  try {
    const candidate = JSON.parse(localStorage.getItem(key) ?? 'null') as RailDraft | null;
    if (candidate && Number.isInteger(candidate.stop) && candidate.stop >= 1 && candidate.stop <= finish &&
        Number.isInteger(candidate.turn) && candidate.turn >= 0 &&
        (candidate.roll === null || [1, 2, 3, 4].includes(candidate.roll))) route = candidate;
  } catch {
    // The route can still be played when saved data is unavailable.
  }
  container.innerHTML = `
    <div class="railway-game" role="region" aria-label="Railway Adventure">
      <div class="railway-header">
        <h2>Railway Adventure</h2>
        <p class="railway-status">Stop <span id="rail-current-stop"></span> of ${finish}</p>
      </div>
      <svg id="rail-svg" viewBox="${finish === 10 ? '0 390 660 220' : '0 0 660 630'}" width="100%" aria-label="Railway board with ${finish} stops" role="img"></svg>
      <div class="railway-controls">
        <button class="btn btn-primary" id="rail-roll-die">Roll the die</button>
        <p id="rail-die"></p>
      </div>
      <form id="railway-challenge" hidden>
        <h3 id="rail-destination"></h3>
        <p lang="nl" id="rail-announcement"></p>
        <button type="button" id="rail-listen">Listen to announcement</button>
        <p><label><span id="rail-question"></span> <input lang="nl" required autocomplete="off"></label></p>
        <button class="btn btn-primary" id="rail-confirm-answer">Confirm answer</button>
      </form>
      <p id="railway-feedback" role="status"></p>
      <button class="btn btn-outline" id="rail-play-again">Restart route</button>
      <button class="btn btn-outline" id="rail-back-to-games">Back to games</button>
    </div>
  `;

  drawBoard(finish);

  const board = container.querySelector<SVGSVGElement>('#rail-svg')!;
  const token = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  token.setAttribute('r', '13');
  token.setAttribute('fill', '#5037C7');
  token.setAttribute('aria-hidden', 'true');
  board.appendChild(token);
  const roll = container.querySelector<HTMLButtonElement>('#rail-roll-die')!;
  const form = container.querySelector<HTMLFormElement>('#railway-challenge')!;
  const answer = form.querySelector('input')!;
  const status = container.querySelector<HTMLElement>('#railway-feedback')!;
  const stop = container.querySelector<HTMLElement>('#rail-current-stop')!;
  const destination = container.querySelector<HTMLElement>('#rail-destination')!;
  const announcement = container.querySelector<HTMLElement>('#rail-announcement')!;
  const question = container.querySelector<HTMLElement>('#rail-question')!;
  const dice = container.querySelector<HTMLElement>('#rail-die')!;
  const committedStop = () => RAILWAY_STOPS[route.stop - 1];
  const transferDeparture = {
    terminal: 'Amersfoort',
    announcement: 'De trein naar Amersfoort vertrekt niet van spoor twee, maar van spoor acht.',
    field: 'Before you leave the station, give the new platform.',
    answers: ['spoor acht', 'acht', '8'],
  };
  const challenge = () => route.stop === finish ? transferDeparture : departures[route.turn % departures.length];

  function save(next: RailDraft): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      route = next;
      return true;
    } catch {
      status.textContent = 'The route could not be saved. Try again.';
      return false;
    }
  }

  function renderTurn(): void {
    const position = committedStop();
    token.setAttribute('cx', String(position.x));
    token.setAttribute('cy', String(position.y));
    stop.textContent = String(route.stop);
    roll.hidden = route.roll !== null || route.stop === finish;
    form.hidden = route.transfer || (route.roll === null && route.stop !== finish);
    dice.textContent = route.roll === null ? '' : `Roll: ${route.roll}. Answer to move.`;
    if (!form.hidden) {
      const current = challenge();
      destination.textContent = current.terminal;
      announcement.textContent = current.announcement;
      question.textContent = current.field;
    }
    if (route.transfer) status.textContent = 'Route and final platform check complete.';
  }

  roll.onclick = () => {
    if (route.roll !== null || route.stop === finish) return;
    if (!save({ ...route, roll: Math.floor(Math.random() * 4) + 1 })) return;
    status.textContent = '';
    renderTurn();
    answer.focus();
  };

  form.onsubmit = (event) => {
    event.preventDefault();
    if (form.hidden) return;
    if (!matchAnswer(answer.value, [...challenge().answers]).ok) {
      status.textContent = 'Try again. Your train stays at this stop.';
      return;
    }
    if (route.stop === finish) {
      if (save({ ...route, transfer: true })) renderTurn();
      return;
    }
    const oldStop = committedStop();
    const { newState } = moveTrain({ ...state, positions: { train: route.stop } }, route.roll!);
    if (!save({ stop: newState.positions.train, turn: route.turn + 1, roll: null, transfer: false })) return;
    answer.value = '';
    renderTurn();
    const position = committedStop();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof token.animate === 'function') {
      token.animate([{ transform: `translate(${oldStop.x - position.x}px, ${oldStop.y - position.y}px)` },
        { transform: 'translate(0, 0)' }], { duration: 540, easing: 'ease-out' });
    }
    status.textContent = route.stop === finish ? 'You arrived. Check one new departure before you leave.' : `Correct. You reached stop ${route.stop}.`;
    if (form.hidden) roll.focus();
    else answer.focus();
  };

  container.querySelector<HTMLButtonElement>('#rail-listen')!.onclick = () => {
    speak(challenge().announcement, { onError: () => { status.textContent = 'Audio unavailable. Read the announcement above.'; } });
  };
  container.querySelector<HTMLButtonElement>('#rail-play-again')!.onclick = () => {
    if (!save(fresh())) return;
    status.textContent = '';
    answer.value = '';
    renderTurn();
  };
  container.querySelector<HTMLButtonElement>('#rail-back-to-games')!.onclick = () =>
    onComplete({ gameId: 'railway', score: route.stop, completed: route.transfer });
  renderTurn();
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
