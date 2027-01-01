// src/games/railway-renderer.ts — §5.1 Game 01 Railway Adventure renderer
// Continuous train motion along SVG path segments, die rolling, board visualization

import { profileKey } from '../data/profile';
import { GameState } from './engine';
import { RAILWAY_STOPS, RAILWAY_BRANCHES, moveTrain, railwayFinish } from './railway';
import { matchAnswer } from '../types';
import { playClip, speak } from '../media/audio';

const departures = [
  { terminal: 'Utrecht', announcement: 'De trein naar Utrecht vertrekt om half drie van spoor vier.', field: 'Which platform?', answers: ['spoor vier', 'vier', '4'] },
  { terminal: 'Leiden', announcement: 'De trein naar Leiden vertrekt niet van spoor twee, maar van spoor zes.', field: 'Which platform should you go to?', answers: ['spoor zes', 'zes', '6'] },
  { terminal: 'Gouda', announcement: 'De trein naar Gouda vertrekt om tien uur van spoor één.', field: 'What time does it leave? Enter the time in digits.', answers: ['10:00', '10'] },
  { terminal: 'Delft', announcement: 'De trein naar Delft vertrekt niet van spoor drie, maar van spoor vijf.', field: 'Which new platform should you go to?', answers: ['spoor vijf', 'vijf', '5'] },
  { terminal: 'Rotterdam', announcement: 'De trein naar Rotterdam vertrekt om kwart over negen van spoor twee.', field: 'What time does it leave? Enter the time in digits.', answers: ['9:15', '09:15'] },
  { terminal: 'Haarlem', announcement: 'De trein naar Haarlem vertrekt van spoor zeven.', field: 'Which platform?', answers: ['spoor zeven', 'zeven', '7'] },
  { terminal: 'Zwolle', announcement: 'De trein naar Zwolle vertrekt vandaag om elf uur in plaats van tien uur.', field: 'What is the new departure time?', answers: ['11:00', '11'] },
  { terminal: 'Breda', announcement: 'De trein van spoor drie rijdt niet naar Breda, maar naar Tilburg.', field: 'Where is the train going?', answers: ['tilburg', 'naar tilburg'] },
  { terminal: 'Den Haag', announcement: 'Voor spoor negen gaat u rechtdoor en daarna linksaf.', field: 'Turn left or right after going straight? Answer in Dutch.', answers: ['links', 'linksaf', 'naar links'] },
  { terminal: 'Eindhoven', announcement: 'De trein naar Eindhoven vertrekt van spoor vier, niet van spoor één.', field: 'Which is the correct platform?', answers: ['spoor vier', 'vier', '4'] },
  { terminal: 'Nijmegen', announcement: 'De trein naar Nijmegen vertrekt om kwart voor twaalf.', field: 'What time does it leave? Enter the time in digits.', answers: ['11:45'] },
  { terminal: 'Alkmaar', announcement: 'Neem de trap naar spoor twee. De lift is buiten gebruik.', field: 'What should you take? Answer in Dutch.', answers: ['de trap', 'trap'] },
] as const;

interface RailDraft {
  stop: number;
  turn: number;
  roll: number | null;
  transfer: boolean;
  offset?: number;
  rivalStop?: number;
  arrival?: 'learner' | 'rival' | 'tie';
}

export function renderRailwayGame(container: HTMLElement, state: GameState, onComplete: (result: unknown) => void): void {
  const finish = railwayFinish(state);
  const rival = state.boardSlots.rival === true;
  const soundKey = profileKey('sound-effects');
  const key = profileKey(`railway:${finish}${rival ? ':rival' : ''}`);
  const fresh = (): RailDraft => ({ stop: 1, turn: 0, roll: null, transfer: false, ...(rival ? { rivalStop: 1 } : {}) });
  let route = fresh();
  try {
    const candidate = JSON.parse(localStorage.getItem(key) ?? 'null') as RailDraft | null;
    if (candidate && Number.isInteger(candidate.stop) && candidate.stop >= 1 && candidate.stop <= finish &&
        Number.isInteger(candidate.turn) && candidate.turn >= 0 &&
        (candidate.roll === null || [1, 2, 3, 4].includes(candidate.roll)) &&
        (!rival || (Number.isInteger(candidate.rivalStop) && candidate.rivalStop! >= 1 && candidate.rivalStop! <= finish)) &&
        (candidate.offset === undefined || (Number.isInteger(candidate.offset) && candidate.offset >= 0 && candidate.offset < departures.length))) route = candidate;
  } catch {
    // The route can still be played when saved data is unavailable.
  }
  container.innerHTML = `
    <div class="railway-game" role="region" aria-label="Railway Adventure">
      <div class="railway-header">
        <h2>Railway Adventure</h2>
        <p class="railway-status">Stop <span id="rail-current-stop"></span> of ${finish}</p>
        ${rival ? '<p>Rival train at stop <span id="rail-rival-stop"></span>. Your answers determine your train’s moves.</p>' : ''}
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

  const board = container.querySelector<SVGSVGElement>('#rail-svg')!;
  const segments = drawBoard(board, finish);
  const token = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  token.setAttribute('class', 'rail-locomotive');
  token.innerHTML = `<circle class="rail-steam" cx="22" cy="-23" r="4" fill="#fff5e6" />
    <rect x="-36" y="-14" width="24" height="15" rx="3" fill="#d46739" stroke="#163c4a" stroke-width="2" />
    <path d="M-12 -2h6M-6 -2v-21h13v8h13v-6h5v6h3v15H-6z" fill="#176e6a" stroke="#163c4a" stroke-width="2" />
    <path d="M-3 -20h6v6h-6z" fill="#fff5e6" />
    <path d="M-7 0h38" stroke="#edb552" stroke-width="3" />
    ${[-30, -18, 0, 10, 22].map((x) => `<g transform="translate(${x} 1)"><g class="rail-wheel"><circle r="4" fill="#163c4a" /><path d="M0 -3v6M-3 0h6" stroke="#edb552" /></g></g>`).join('')}`;
  token.setAttribute('aria-hidden', 'true');
  const rivalToken = rival ? token.cloneNode(true) as SVGGElement : undefined;
  if (rivalToken) {
    rivalToken.classList.add('rail-rival');
    board.appendChild(rivalToken);
  }
  board.appendChild(token);
  const roll = container.querySelector<HTMLButtonElement>('#rail-roll-die')!;
  const form = container.querySelector<HTMLFormElement>('#railway-challenge')!;
  const answer = form.querySelector('input')!;
  const status = container.querySelector<HTMLElement>('#railway-feedback')!;
  const stop = container.querySelector<HTMLElement>('#rail-current-stop')!;
  const destination = container.querySelector<HTMLElement>('#rail-destination')!;
  const announcement = container.querySelector<HTMLElement>('#rail-announcement')!;
  const question = container.querySelector<HTMLElement>('#rail-question')!;
  let movementSound: ReturnType<typeof playClip> | undefined;
  let moving = false;
  let stride = 0;
  const confirm = form.querySelector<HTMLButtonElement>('[type=submit], #rail-confirm-answer')!;
  const dice = container.querySelector<HTMLElement>('#rail-die')!;
  const committedStop = () => RAILWAY_STOPS[route.stop - 1];
  const transferDeparture = {
    terminal: 'Amersfoort',
    announcement: 'De trein naar Amersfoort vertrekt niet van spoor twee, maar van spoor acht.',
    field: 'Before you leave the station, give the new platform.',
    answers: ['spoor acht', 'acht', '8'],
  };
  const challenge = () => route.stop === finish ? transferDeparture : departures[(route.turn + (route.offset ?? 0)) % departures.length];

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
    token.setAttribute('transform', `translate(${position.x} ${position.y})`);
    token.classList.remove('is-moving');
    stop.textContent = String(route.stop);
    const rivalStatus = container.querySelector('#rail-rival-stop');
    if (rivalToken && rivalStatus) {
      const rivalPosition = RAILWAY_STOPS[(route.rivalStop ?? 1) - 1];
      rivalToken.setAttribute('transform', `translate(${rivalPosition.x} ${rivalPosition.y + 18})`);
      rivalStatus.textContent = String(rivalPosition.id);
    }
    roll.hidden = route.roll !== null || route.stop === finish;
    form.hidden = route.transfer || (route.roll === null && route.stop !== finish);
    dice.textContent = route.roll === null ? '' : `Roll: ${route.roll}. Answer to move.`;
    if (!form.hidden) {
      const current = challenge();
      destination.textContent = current.terminal;
      announcement.textContent = current.announcement;
      question.textContent = current.field;
    }
    if (route.transfer) status.textContent = !rival ? 'Route and final platform check complete.'
      : route.arrival === 'rival' ? 'The rival arrived first. Your final platform check is complete.'
        : route.arrival === 'tie' || (!route.arrival && route.rivalStop === finish) ? 'Both trains arrived. Your final platform check is complete.'
          : 'You reached the station first and completed the final platform check.';
  }

  roll.onclick = () => {
    if (moving || route.roll !== null || route.stop === finish) return;
    if (!save({ ...route, roll: Math.floor(Math.random() * 4) + 1 })) return;
    status.textContent = '';
    renderTurn();
    answer.focus();
  };

  form.onsubmit = (event) => {
    event.preventDefault();
    if (moving || form.hidden) return;
    if (!matchAnswer(answer.value, [...challenge().answers]).ok) {
      status.textContent = 'Try again. Your train stays at this stop.';
      return;
    }
    if (route.stop === finish) {
      if (save({ ...route, transfer: true })) renderTurn();
      return;
    }
    const oldStop = route.stop;
    const { newState, candidateStop } = moveTrain({ ...state, positions: { train: route.stop } }, route.roll!);
    const newStop = newState.positions.train;
    const currentRivalStop = route.rivalStop ?? 1;
    const rivalRoll = 1 + ((route.turn * 7 + 1) % 4);
    const rivalMove = rival ? moveTrain({ ...state, positions: { train: currentRivalStop } }, rivalRoll) : undefined;
    const rivalStop = rivalMove?.newState.positions.train;
    let arrival = route.arrival;
    if (rival && !arrival) {
      if (currentRivalStop === finish) arrival = 'rival';
      else if (newStop === finish) arrival = rivalStop === finish ? 'tie' : 'learner';
      else if (rivalStop === finish) arrival = 'rival';
    }
    if (!save({ stop: newStop, turn: route.turn + 1, roll: null, transfer: false, offset: route.offset, rivalStop, arrival })) return;
    answer.value = '';
    const pathForMove = (from: number, candidate: number, to: number) => {
      const keys = Array.from({ length: candidate - from }, (_, i) => `${from + i}-${from + i + 1}`);
      if (to !== candidate) keys.push(`${candidate}-${to}`);
      return keys.map((id) => segments.get(id)!);
    };
    const paths = pathForMove(oldStop, candidateStop, newStop);
    const rivalPaths = rivalMove && rivalStop !== undefined
      ? pathForMove(currentRivalStop, rivalMove.candidateStop, rivalStop)
      : [];
    const settle = () => {
      movementSound?.cancel();
      moving = false;
      confirm.disabled = false;
      renderTurn();
      status.textContent = route.stop === finish ? 'You arrived. Check one new departure before you leave.' : `Correct. You reached stop ${route.stop}.`;
      if (form.hidden) roll.focus();
      else answer.focus();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !paths.length ||
        [...paths, ...rivalPaths].some((path) => typeof path?.getTotalLength !== 'function')) {
      settle();
      return;
    }
    moving = true;
    try {
      if (localStorage.getItem(soundKey) !== 'off') movementSound = playClip('/assets/sfx/railway-chug.mp3');
    } catch { /* Sound is optional. */ }
    confirm.disabled = true;
    token.classList.add('is-moving');
    const run = ++stride;
    const started = performance.now();
    const setupMotion = (train: SVGGElement, routePaths: SVGPathElement[], yOffset = 0) => {
      const wheels = train.querySelectorAll('.rail-wheel');
      const lengths = routePaths.map((path) => path.getTotalLength());
      return (fraction: number) => {
        const progress = fraction * routePaths.length;
        const segment = Math.min(routePaths.length - 1, Math.floor(progress));
        const length = lengths[segment];
        const distance = (progress - segment) * length;
        const point = routePaths[segment].getPointAtLength(distance);
        const next = routePaths[segment].getPointAtLength(Math.min(distance + 2, length));
        const flip = next.x < point.x ? -1 : 1;
        const angle = Math.atan2((next.y - point.y) * flip, Math.abs(next.x - point.x)) * 180 / Math.PI;
        train.setAttribute('transform', `translate(${point.x} ${point.y + yOffset}) rotate(${angle}) scale(${flip} 1)`);
        const wheelDistance = lengths.slice(0, segment).reduce((sum, value) => sum + value, distance);
        wheels.forEach((wheel) => wheel.setAttribute('transform', `rotate(${wheelDistance * 14})`));
      };
    };
    const movePlayer = setupMotion(token, paths);
    const moveRival = rivalToken && rivalPaths.length ? setupMotion(rivalToken, rivalPaths, 18) : undefined;
    const duration = Math.max(paths.length, rivalPaths.length) * 620;
    function frame(now: number): void {
      if (!container.isConnected || stride !== run) return;
      const elapsed = now - started;
      if (elapsed >= duration || document.hidden) {
        settle();
        return;
      }
      const fraction = Math.max(0, elapsed / duration);
      const eased = fraction * fraction * (3 - 2 * fraction);
      movePlayer(eased);
      moveRival?.(eased);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };

  container.querySelector<HTMLButtonElement>('#rail-listen')!.onclick = () => {
    speak(challenge().announcement, { onError: () => { status.textContent = 'Audio unavailable. Read the announcement above.'; } });
  };
  container.querySelector<HTMLButtonElement>('#rail-play-again')!.onclick = () => {
    if (!save({ ...fresh(), offset: ((route.offset ?? 0) + 4) % departures.length })) return;
    stride++;
    movementSound?.cancel();
    moving = false;
    confirm.disabled = false;
    status.textContent = '';
    answer.value = '';
    renderTurn();
  };
  container.querySelector<HTMLButtonElement>('#rail-back-to-games')!.onclick = () =>
    onComplete({ gameId: 'railway', score: route.stop, completed: route.transfer });
  renderTurn();
}

function drawBoard(svg: SVGSVGElement, finish: number): Map<string, SVGPathElement> {
  const namespace = 'http://www.w3.org/2000/svg';
  const paths = new Map<string, SVGPathElement>();
  svg.innerHTML = `<g aria-hidden="true">
    <rect width="660" height="630" fill="#dae5c8" />
    <path d="M0 60Q140 150 320 60T660 80V0H0ZM0 630V595Q190 573 350 605T660 605V630Z" fill="#9bc5c4" />
    <path d="M0 380Q120 300 225 380T445 381T660 372" fill="none" stroke="#bdd4ad" stroke-width="50" />
    <path d="M23 445h37v-44H23zM611 520h29v-42h-29z" fill="#f7f3eb" />
    <path d="M18 405l23-19 24 19zm588 77 20-18 19 18z" fill="#d46739" />
    <g fill="#59805b">
      ${[35, 110, 235, 342, 470, 616].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 488 : 395}" r="${i % 2 ? 10 : 13}"/>`).join('')}
    </g>
  </g>`;
  const links = RAILWAY_STOPS.slice(0, finish - 1).map((stop) => ({ from: stop.id, to: stop.id + 1, type: 'track' }));
  links.push(...Object.values(RAILWAY_BRANCHES).filter((branch) => branch.from <= finish && branch.to <= finish));
  links.forEach(({ from, to, type }) => {
    const a = RAILWAY_STOPS[from - 1];
    const b = RAILWAY_STOPS[to - 1];
    const path = document.createElementNS(namespace, 'path');
    const bend = a.x < 300 ? -54 : 54;
    const d = a.y === b.y ? `M${a.x} ${a.y}H${b.x}`
      : type === 'track' ? `M${a.x} ${a.y}C${a.x + bend} ${a.y},${b.x + bend} ${b.y},${b.x} ${b.y}`
        : `M${a.x} ${a.y}Q${(a.x + b.x) / 2 + 40} ${(a.y + b.y) / 2 - 40},${b.x} ${b.y}`;
    path.setAttribute('d', d);
    path.setAttribute('class', `rail-segment rail-segment-${type}`);
    path.setAttribute('data-segment', `${from}-${to}`);
    paths.set(`${from}-${to}`, path);
    svg.appendChild(path);
  });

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
  return paths;
}
