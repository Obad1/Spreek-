import { type GameState } from './engine';
import { BOARD_RACE_MANIFEST } from './board-race';
import { getChallenges } from '../content/challenges';
import { profileKey } from '../data/profile';
import { esc, matchAnswer } from '../types';
import { progressCredit } from './progress-credit';

const finish = 20;
const fallback = { prompt: 'Ask for water politely.', accepted: ['mag ik wat water', 'mag ik wat water alstublieft'], hint: 'Start with Mag ik…' };
const collision = { prompt: 'Say “Excuse me, may I pass?” in Dutch.', accepted: ['pardon mag ik erlangs', 'sorry mag ik erlangs', 'mag ik erlangs'], hint: 'Use Mag ik erlangs?' };

interface Race {
  positions: [number, number];
  turn: 0 | 1;
  nextQuestion: number;
  pending: { roll: number; question: number; help: boolean; bump: boolean } | null;
  winner: 0 | 1 | null;
}

export function renderBoardRaceGame(container: HTMLElement, state: GameState, onComplete: (result: { completed: boolean; score: number }) => void): void {
  const local = state.boardSlots.passAndPlay === true;
  const names = local ? ['Player one', 'Player two'] : ['You', 'Computer'];
  const key = profileKey(`board-race:v2:${local ? 'local' : 'solo'}`);
  const pool = getChallenges('skill-00D-food', 'A1');
  if (!pool.length) pool.push({ ...fallback, id: 'water-request', level: 'A1', skill: 'skill-00D-food' });
  const fresh = (): Race => ({ positions: [0, 0], turn: 0, nextQuestion: 0, pending: null, winner: null });
  let race = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Race | null;
    if (saved?.positions?.length === 2 && saved.positions.every(position => Number.isInteger(position) && position >= 0 && position <= finish) &&
        (saved.turn === 0 || saved.turn === 1) && Number.isInteger(saved.nextQuestion)) race = saved;
  } catch { /* A fresh round remains available. */ }

  container.innerHTML = `
    <section class="board-race-game" aria-label="${BOARD_RACE_MANIFEST.title}">
      <p id="race-position"></p>
      <ol class="race-track" aria-label="Race track"></ol>
      <button type="button" class="btn btn-primary" id="roll-dice">Roll dice</button>
      <form id="race-form" hidden>
        <label><span id="race-question"></span><input lang="nl" required autocomplete="off"></label>
        <button type="button" id="race-hint">Hint</button>
        <button class="btn btn-primary">Submit challenge</button>
      </form>
      <p id="race-feedback" role="status"></p>
      <button type="button" class="btn btn-outline" id="race-replay" hidden>Play again</button>
      <button type="button" class="btn btn-outline" id="race-back">Back to games</button>
    </section>`;
  const position = container.querySelector<HTMLElement>('#race-position')!;
  const track = container.querySelector<HTMLOListElement>('.race-track')!;
  const dice = container.querySelector<HTMLButtonElement>('#roll-dice')!;
  const form = container.querySelector<HTMLFormElement>('#race-form')!;
  const feedback = container.querySelector<HTMLElement>('#race-feedback')!;
  const input = form.querySelector('input')!;
  const question = form.querySelector<HTMLElement>('#race-question')!;
  const back = container.querySelector<HTMLButtonElement>('#race-back')!;
  const replay = container.querySelector<HTMLButtonElement>('#race-replay')!;

  function getQuestion(): typeof fallback {
    const pending = race.pending;
    return pending?.bump ? collision : pool[pending?.question ?? 0] ?? fallback;
  }

  function save(): void {
    try { localStorage.setItem(key, JSON.stringify(race)); }
    catch { feedback.textContent += ' The race could not be saved.'; }
  }

  function render(): void {
    const ended = race.winner !== null;
    position.textContent = `${names[0]}: ${race.positions[0]} / ${finish}. ${names[1]}: ${race.positions[1]} / ${finish}. ${ended ? `${names[race.winner!]} reached home.` : `Turn: ${names[race.turn]}.`}`;
    track.innerHTML = Array.from({ length: finish + 1 }, (_, index) => {
      const tokens = race.positions.map((step, actor) => step === index ? `<span class="race-token race-token-${actor}" aria-label="${esc(names[actor])}">${actor + 1}</span>` : '').join('');
      return `<li><span>${index === 0 ? 'Start' : index === finish ? 'Home' : index}</span>${tokens}</li>`;
    }).join('');
    dice.hidden = Boolean(race.pending) || ended;
    form.hidden = !race.pending;
    replay.hidden = !ended;
    back.textContent = ended && (local || race.winner === 0) ? 'Try a new situation' : 'Back to games';
    if (race.pending) question.textContent = getQuestion().prompt;
  }

  function finishTurn(message: string): void {
    if (race.positions[race.turn] === finish) race.winner = race.turn;
    if (race.winner === null) {
      if (local) race.turn = race.turn === 0 ? 1 : 0;
      else {
        race.positions[1] = Math.min(finish, race.positions[1] + Math.floor(Math.random() * 3) + 1);
        if (race.positions[1] === finish) race.winner = 1;
      }
    }
    race.pending = null;
    feedback.textContent = message;
    save();
    render();
    (race.winner === null ? dice : back).focus();
  }

  dice.onclick = () => {
    if (race.pending || race.winner !== null) return;
    const roll = Math.floor(Math.random() * 4) + 1;
    race.pending = { roll, question: race.nextQuestion % pool.length, help: false, bump: false };
    race.nextQuestion++;
    feedback.textContent = `Rolled ${roll}. Answer to move.`;
    save();
    input.value = '';
    render();
    input.focus();
  };
  container.querySelector<HTMLButtonElement>('#race-hint')!.onclick = () => {
    if (!race.pending) return;
    race.pending.help = true;
    feedback.textContent = getQuestion().hint;
    save();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const pending = race.pending;
    if (!pending) return;
    const credit = progressCredit(matchAnswer(input.value, getQuestion().accepted).ok, pending.help);
    const other = race.turn === 0 ? 1 : 0;
    if (pending.bump) {
      if (credit === 1) race.positions[other] = Math.max(0, race.positions[other] - 2);
      finishTurn(credit === 1 ? 'You passed and moved the other token back two spaces.' : 'Both tokens stay on the shared space.');
      return;
    }
    const move = credit === 0 ? 0 : Math.floor(pending.roll * credit);
    race.positions[race.turn] = Math.min(finish, race.positions[race.turn] + move);
    if (move && race.positions[race.turn] < finish && race.positions[race.turn] === race.positions[other]) {
      race.pending = { ...pending, bump: true, help: false };
      feedback.textContent = 'You landed together. Answer the passing challenge.';
      save();
      input.value = '';
      render();
      input.focus();
      return;
    }
    finishTurn(move ? `Moved ${move} spaces${pending.help ? ' with help' : ''}.` : 'No move this turn.');
  };
  replay.onclick = () => {
    race = fresh();
    feedback.textContent = 'New race.';
    save();
    render();
    dice.focus();
  };
  back.onclick = () => onComplete({ score: Math.max(...race.positions), completed: race.winner !== null && (local || race.winner === 0) });
  render();
}
