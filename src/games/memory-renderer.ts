import { type GameState } from './engine';
import { buildMemoryBoard, createMemoryState, MEMORY_PAIRS } from './memory';
import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES } from '../content/first-food';
import { profileKey } from '../data/profile';
import { esc } from '../types';
import { speak, stop } from '../media/audio';

interface Round {
  seed: number;
  first: string | null;
  matched: string[];
}

export function renderMemoryGame(container: HTMLElement, state: GameState, onComplete: (result: { completed: boolean; score: number }) => void): void {
  const key = profileKey('memory:v1');
  let round: Round = { seed: state.seed, first: null, matched: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Round | null;
    if (saved && Number.isInteger(saved.seed) && Array.isArray(saved.matched) &&
        saved.matched.every(id => MEMORY_PAIRS.some(pair => pair.id === id))) {
      round = { ...saved, matched: [...new Set(saved.matched)] };
    }
  } catch { /* A fresh round remains available. */ }
  let cards = buildMemoryBoard(MEMORY_PAIRS, round.seed);
  let second: string | null = null;
  let busy = false;

  container.innerHTML = `
    <section class="memory-game" aria-label="Memory Match">
      <p id="memory-score"></p>
      <div class="memory-board" role="group" aria-label="Memory cards"></div>
      <p id="memory-feedback" role="status"></p>
      <div class="memory-controls">
        <button type="button" class="btn btn-outline" id="memory-play-again" hidden>Play again</button>
        <button type="button" class="btn btn-primary" id="memory-transfer" hidden>Try a new situation</button>
        <button type="button" class="btn btn-outline" data-screen="games">Back to games</button>
      </div>
    </section>
  `;

  const board = container.querySelector<HTMLElement>('.memory-board')!;
  const feedback = container.querySelector<HTMLElement>('#memory-feedback')!;
  const score = container.querySelector<HTMLElement>('#memory-score')!;
  const replay = container.querySelector<HTMLButtonElement>('#memory-play-again')!;
  const transfer = container.querySelector<HTMLButtonElement>('#memory-transfer')!;

  function save(): void {
    try { localStorage.setItem(key, JSON.stringify(round)); }
    catch { feedback.textContent += ' This turn could not be saved.'; }
  }

  function render(focusId?: string): void {
    const complete = round.matched.length === MEMORY_PAIRS.length;
    replay.hidden = transfer.hidden = !complete;
    score.textContent = `${round.matched.length} / ${MEMORY_PAIRS.length} pairs`;
    board.replaceChildren(...cards.map((card, index) => {
      const matched = round.matched.includes(card.pairId);
      const visible = matched || round.first === card.id || second === card.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `memory-card${matched ? ' matched' : visible ? ' flipped' : ''}`;
      button.dataset.card = card.id;
      button.disabled = busy || visible;
      const pair = MEMORY_PAIRS.find(item => item.id === card.pairId)!;
      const picture = Object.values(FIRST_FOOD_SCENES).find(scene => scene.word.split(' ').at(-1) === pair.word);
      button.setAttribute('aria-label', visible
        ? `${card.type === 'word' ? 'Dutch' : 'Meaning'}: ${card.content}`
        : `Hidden card ${index + 1}`);
      if (visible && picture && card.type === 'meaning') {
        button.innerHTML = `<span aria-hidden="true" class="first-food-picture picture-${esc(picture.picture)}"></span>`;
      } else {
        button.textContent = visible ? card.content : '?';
      }
      button.onclick = () => flip(card.id);
      return button;
    }));
    if (focusId) {
      const index = cards.findIndex(card => card.id === focusId);
      for (let offset = 1; offset <= cards.length; offset++) {
        const next = board.children[(index + offset) % cards.length] as HTMLButtonElement;
        if (!next.disabled) { next.focus(); return; }
      }
      if (complete) transfer.focus();
    }
  }

  function flip(id: string): void {
    const card = cards.find(entry => entry.id === id)!;
    if (busy || round.first === id || round.matched.includes(card.pairId)) return;
    if (card.type === 'word') {
      const scene = Object.entries(FIRST_FOOD_SCENES).find(([, item]) => item.word.split(' ').at(-1) === card.content);
      speak(card.content, { clipUrl: scene ? FIRST_FOOD_AUDIO[scene[0]] : undefined, speed: 0.9 });
    }
    if (!round.first) {
      round.first = id;
      feedback.textContent = 'Turn over one more card.';
      save();
      render(id);
      return;
    }
    const pair = cards.find(entry => entry.id === round.first)?.pairId;
    if (pair === card.pairId) {
      round.matched.push(pair);
      round.first = null;
      feedback.textContent = round.matched.length === MEMORY_PAIRS.length ? 'All pairs matched.' : 'Pair matched.';
      save();
      render(id);
      return;
    }
    second = id;
    busy = true;
    feedback.textContent = 'Those cards do not match.';
    render();
    window.setTimeout(() => {
      if (!board.isConnected) return;
      round.first = second = null;
      busy = false;
      save();
      render(id);
    }, 720);
  }

  replay.onclick = () => {
    stop();
    round = { seed: createMemoryState().seed, first: null, matched: [] };
    cards = buildMemoryBoard(MEMORY_PAIRS, round.seed);
    feedback.textContent = 'New round.';
    save();
    render();
    board.querySelector('button')?.focus();
  };
  transfer.onclick = () => onComplete({ completed: true, score: round.matched.length });
  if (!cards.some(card => card.id === round.first)) round.first = null;
  save();
  render();
}
