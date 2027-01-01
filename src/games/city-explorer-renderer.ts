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
          <svg id="city-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet" style="width:100%;height:420px;display:block;background:#F7F3EB;border:1px solid #DED5C5;border-radius:16px;">
            <!-- edges -->
            ${CITY_EDGES.map((e) => {
              const a = nodesById.get(e.from);
              const b = nodesById.get(e.to);
              if (!a || !b) return '';
              return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#B9B0A0" stroke-width="6" stroke-linecap="round" />`;
            }).join('')}
            <!-- nodes -->
            ${CITY_NODES.map((n) => {
              const visited = visitedNodes.includes(n.id);
              const current = n.id === currentNode;
              const landmark = landmarksHit.includes(n.landmark || '');
              return `<g class="city-node" data-id="${n.id}" ${current ? 'aria-current="location"' : ''}>
                <circle cx="${n.x}" cy="${n.y}" r="22" fill="${current ? '#176E6A' : visited ? '#176B45' : '#DED5C5'}" stroke="#172E39" stroke-width="${current ? 3 : 2}"/>
                <text x="${n.x}" y="${n.y + 6}" text-anchor="middle" font-size="11" fill="#172E39" font-weight="600" pointer-events="none">${esc(n.label)}</text>
                ${landmark ? `<circle cx="${n.x}" cy="${n.y - 14}" r="6" fill="#EDB552" />` : ''}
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
