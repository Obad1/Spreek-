import { roundProgress } from './round-progress';
// src/games/city-explorer-renderer.ts — §5.13 Game 13 City Explorer / Map Quest renderer
import { GameState } from './engine';
import {
  CITY_EXPLORER_MANIFEST,
  CITY_NODES,
  CITY_EDGES,
  CITY_MISSIONS,
  createCityExplorerState,
  moveToNode,
  nextWaypoint,
  type MapNode,
} from './city-explorer';
import { esc } from '../types';
import { announce } from '../accessibility/a11y';

export function renderCityExplorerGame(
  container: HTMLElement,
  state: GameState,
  onComplete: (result: any) => void
): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress(`city:${slots.mission?.scenarioId ?? 'mission-1'}`, slots, ['currentNode', 'visitedNodes', 'route', 'landmarksHit']);
  let currentNode = slots.currentNode || 'house';
  let visitedNodes = slots.visitedNodes || ['house'];
  let route = slots.route || [];
  let mission = slots.mission || CITY_MISSIONS[0];
  let landmarksHit = slots.landmarksHit || [];

  const nodesById = new Map(CITY_NODES.map((n) => [n.id, n]));
  const legalEdges = CITY_EDGES.filter((e) => e.from === currentNode);

  const destination = nextWaypoint(mission, ['house', ...route]);
  const reachedGoal = destination === undefined;

  container.innerHTML = `
    <section class="city-game" role="region" aria-label="City Explorer">
      <header class="city-header">
        <h2>City Explorer</h2>
        <p class="city-mission">${esc(mission.goal)}</p>
        <div class="city-actions">
          <button class="btn btn-outline" id="city-back" type="button">${reachedGoal ? 'Try a new situation' : 'Back to games'}</button>
        </div>
      </header>

      <div class="city-body">
        <div class="city-mission-card" aria-label="Mission">
          <h3>Mission</h3>
          <p>${esc(mission.goal)}</p>
          <p class="city-waypoints">Stops: ${mission.waypoints.map((w: string) => {
            const n = nodesById.get(w);
            return esc(n ? n.label : w);
          }).join(' → ')}</p>
          ${destination ? `<p>Next stop: ${esc(nodesById.get(destination)?.label ?? destination)}.</p>` : ''}
          <p class="city-progress">Visited: ${visitedNodes.map((v: string) => {
            const n = nodesById.get(v);
            return esc(n ? n.label : v);
          }).join(', ')}</p>
        </div>

        <div class="city-map" aria-label="Town map">
          <svg id="city-svg" viewBox="0 0 1050 745" role="img" aria-label="Town map showing streets and visited stops">
            <rect width="1050" height="745" rx="18" fill="#ece9cd"/>
            <path d="M0 250 Q210 330 390 255 T750 252 T1050 230 V295 Q920 340 752 310 T390 320 T0 310Z" fill="#b2d6d4"/>
            <path d="M0 250 Q210 330 390 255 T750 252 T1050 230 M0 310 Q220 390 390 320 T752 310 T1050 295" fill="none" stroke="#93bab5" stroke-width="3"/>
            <path d="M0 470 Q152 432 236 475 T446 480 L410 745H0Z M615 0H810L775 140L636 115Z" fill="#d5dfb5"/>
            ${CITY_EDGES.map((edge) => {
              const from = nodesById.get(edge.from)!;
              const to = nodesById.get(edge.to)!;
              const line = `x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"`;
              return `<line ${line} stroke="#bca88b" stroke-width="20" stroke-linecap="round"/>
                <line ${line} stroke="#fff7e4" stroke-width="13" stroke-linecap="round"/>`;
            }).join('')}
            ${CITY_NODES.map((node) => {
              const visited = visitedNodes.includes(node.id);
              const current = node.id === currentNode;
              const color = current ? '#176e6a' : visited ? '#176b45' : '#805047';
              const roof = node.id === 'hospital' || node.id === 'market'
                ? '<path d="M-28 0H28V-12H-28Z"/>'
                : '<path d="M-30 0L0-25L30 0Z"/>';
              return `<g class="city-node" data-id="${node.id}" ${current ? 'aria-current="location"' : ''} transform="translate(${node.x} ${node.y})">
                <ellipse cy="22" rx="33" ry="8" fill="#575552" opacity=".2"/>
                <g fill="${color}">${roof}</g>
                <path d="M-24 0H24V21H-24Z" fill="#fff9e8" stroke="${color}" stroke-width="3"/>
                <path d="M-6 21V8H6V21M-17 7H-12V13H-17ZM12 7H17V13H12Z" fill="${color}"/>
                ${current ? '<circle cy="-36" r="8" fill="#edb552" stroke="#163c4a" stroke-width="3"/>' : ''}
                <rect x="-72" y="28" width="144" height="27" rx="9" fill="${color}"/>
                <text y="47" text-anchor="middle" font-size="17" fill="white" font-weight="700">${esc(node.label)}</text>
              </g>`;
            }).join('')}
          </svg>
          <div class="city-hints">
            ${legalEdges.map((e) => {
              const n = nodesById.get(e.to);
              return `<button class="btn btn-outline city-move" type="button" data-to="${e.to}">${esc(n ? n.label : e.to)} (${esc(e.direction)})</button>`;
            }).join('') || '<p>No legal moves.</p>'}
          </div>
        </div>
      </div>

      <div id="city-feedback" class="city-feedback" aria-live="polite"></div>

      ${reachedGoal
        ? `<div class="city-result" aria-live="polite"><h3>Mission complete</h3><p>You reached ${mission.waypoints.map((w: string) => {
          const n = nodesById.get(w); return esc(n ? n.label : w);
        }).join(' and ')}.</p></div>`
        : ''
      }
    </section>
  `;

  const feedbackEl = document.getElementById('city-feedback')!;

  container.querySelector('.city-hints')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.city-move');
    if (!btn) return;
    const to = btn.dataset.to!;
    const result = moveToNode(state, to);
    if (!result.valid) {
      feedbackEl.innerHTML = `<div class="feedback miss">${esc(result.msg)}</div>`;
      feedbackEl.style.display = 'block';
      return;
    }
    currentNode = to;
    if (!visitedNodes.includes(to)) visitedNodes.push(to);
    route.push(to);
    const node = nodesById.get(to);
    if (node?.landmark && !landmarksHit.includes(node.landmark)) {
      landmarksHit.push(node.landmark);
    }
    slots.currentNode = currentNode;
    slots.visitedNodes = visitedNodes;
    slots.route = route;
    slots.landmarksHit = landmarksHit;
    progress.save();
    announce(result.msg);
    renderCityExplorerGame(container, state, onComplete);
  });

  document.getElementById('city-back')?.addEventListener('click', () =>
    onComplete({ gameId: 'city-explorer', score: reachedGoal ? 100 : 0, completed: reachedGoal })
  );
}
