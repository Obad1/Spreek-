import { GameState } from './engine';
import { BOARD_RACE_MANIFEST } from './board-race';
import { getRandomChallenge } from '../content/challenges';
import { matchAnswer } from '../types';
import { progressCredit } from './progress-credit';

export function renderBoardRaceGame(container: HTMLElement, _state: GameState, onComplete: (result: unknown) => void): void {
  const finish = 20;
  let player = 0;
  let bot = 0;
  let roll = 0;
  let help = false;
  let challenge: { prompt: string; hint: string; accepted: string[] } | undefined;

  container.innerHTML = `
    <div class="board-race-game" role="region" aria-label="${BOARD_RACE_MANIFEST.title}">
      <p id="race-position"></p>
      <button class="btn btn-primary" id="roll-dice">Roll dice</button>
      <form id="race-form" hidden>
        <label><span id="race-question"></span><input lang="nl" required autocomplete="off"></label>
        <button type="button" id="race-hint">Hint</button>
        <button class="btn btn-primary">Submit challenge</button>
      </form>
      <p id="race-feedback" role="status"></p>
      <button class="btn btn-outline" id="race-back">Back to games</button>
    </div>`;
  const position = container.querySelector<HTMLElement>('#race-position')!;
  const dice = container.querySelector<HTMLButtonElement>('#roll-dice')!;
  const form = container.querySelector<HTMLFormElement>('#race-form')!;
  const feedback = container.querySelector<HTMLElement>('#race-feedback')!;
  const input = form.querySelector('input')!;
  const question = form.querySelector<HTMLElement>('#race-question')!;
  const updatePosition = () => {
    position.textContent = `You: ${player} / ${finish}. Computer: ${bot} / ${finish}.`;
  };

  dice.onclick = () => {
    roll = Math.floor(Math.random() * 4) + 1;
    challenge = getRandomChallenge('skill-00D-food', 'A1') ?? {
      prompt: 'Ask for water politely.', accepted: ['mag ik wat water', 'mag ik wat water alstublieft'], hint: 'Start with Mag ik…',
    };
    help = false;
    dice.disabled = false;
    dice.hidden = true;
    question.textContent = challenge.prompt;
    input.value = '';
    form.hidden = false;
    feedback.textContent = `You rolled ${roll}. Answer to move.`;
    input.focus();
  };
  container.querySelector<HTMLButtonElement>('#race-hint')!.onclick = () => {
    if (!challenge) return;
    help = true;
    feedback.textContent = challenge.hint;
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!challenge) return;
    const move = progressCredit(matchAnswer(input.value, challenge.accepted).ok, help) * roll;
    challenge = undefined;
    player = Math.min(finish, player + move);
    if (player < finish) bot = Math.min(finish, bot + Math.floor(Math.random() * 3) + 1);
    updatePosition();
    form.hidden = true;
    const ended = player === finish || bot === finish;
    dice.hidden = ended;
    if (player === finish) container.querySelector('#race-back')!.textContent = 'Try a new situation';
    feedback.textContent = player === finish ? 'You reached home.' : bot === finish ? 'The computer reached home.'
      : move === 0 ? 'No move this turn.' : `You moved ${move} spaces${help ? ' with help' : ''}.`;
    if (!ended) dice.focus();
  };
  container.querySelector<HTMLButtonElement>('#race-back')!.onclick = () =>
    onComplete({ gameId: 'board-race', score: player, completed: player === finish });
  updatePosition();
}
