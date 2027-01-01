import { activeProfileId } from '../data/profile';
import { get, putFirstAttempt } from '../data/storage';
import { esc, matchAnswer } from '../types';

interface Transfer {
  id: string;
  prompt: string;
  accepted: string[];
}

export const GAME_TRANSFERS: Record<string, Transfer> = {
  cooking: { id: 'slice-cucumber', prompt: 'A new recipe says “Slice the cucumber”. Write the Dutch instruction.', accepted: ['snijd de komkommer', 'snij de komkommer', 'snijd de komkommer in plakjes', 'snij de komkommer in plakjes'] },
  football: { id: 'pass-left', prompt: 'Your teammate is now on the left. Tell a player to pass the ball to the left in Dutch.', accepted: ['speel de bal naar links', 'pass de bal naar links', 'speel de bal naar de linkerkant'] },
  house: { id: 'keys-in-drawer', prompt: 'In a different room, the keys are in the drawer. Describe that in Dutch.', accepted: ['de sleutels liggen in de la', 'de sleutels liggen in de lade', 'de sleutels zijn in de la', 'de sleutels zijn in de lade'] },
  detective: { id: 'receipt-time', prompt: 'A receipt says 14:10. A witness reports 15:00. Which source has the earlier time? Answer in Dutch.', accepted: ['de bon', 'de kassabon', 'het bonnetje'] },
  story: { id: 'move-time-to-front', prompt: 'Start with Morgen and say you will work tomorrow.', accepted: ['morgen werk ik', 'morgen ga ik werken'] },
  memory: { id: 'fruit-without-cards', prompt: 'With the cards hidden, write the Dutch word for apple.', accepted: ['appel', 'de appel'] },
  'city-explorer': { id: 'new-station-directions', prompt: 'On a new route, tell someone to turn right at the station. Answer in Dutch.', accepted: ['ga rechtsaf bij het station', 'sla rechtsaf bij het station', 'bij het station rechtsaf'] },
  'claim-square': { id: 'morning-greeting', prompt: 'Greet a shopkeeper in the morning in Dutch.', accepted: ['goedemorgen', 'goeiemorgen'] },
  'board-race': { id: 'order-a-fish', prompt: 'At the next stall, ask politely for fish using a complete Dutch request.', accepted: ['mag ik wat vis', 'mag ik wat vis alstublieft', 'ik wil graag wat vis'] },
  'market-basket': { id: 'order-pears', prompt: 'At the next stall, ask for two pears in Dutch.', accepted: ['mag ik twee peren', 'mag ik twee peren alstublieft', 'twee peren graag', 'ik wil graag twee peren'] },
  'service-desk': { id: 'confirm-thursday', prompt: 'A different receptionist offers Thursday at nine. Confirm the day and time in Dutch.', accepted: ['donderdag om negen uur', 'dus donderdag om negen uur', 'ja donderdag om negen uur'] },
};

export function openGameTransfer(container: HTMLElement, gameId: string, task: Transfer, close?: () => void): void {
  const profileId = activeProfileId();
  const attemptId = `game-transfer:${profileId}:${gameId}:${task.id}`;
  container.innerHTML = `
    <section class="card" aria-labelledby="game-transfer-title">
      <h2 id="game-transfer-title">Try a new situation</h2>
      <p>Your game is complete. This optional writing check is saved separately.</p>
      <form><label>${esc(task.prompt)} <input lang="nl" required autocomplete="off"></label>
        <button class="btn btn-primary">Check answer</button>
      </form>
      <p role="status"></p>
      ${close ? '<button type="button" class="btn btn-outline" id="transfer-back">Back to games</button>' : ''}
    </section>
  `;
  const form = container.querySelector('form')!;
  const input = form.querySelector('input')!;
  const submit = form.querySelector('button')!;
  const status = container.querySelector<HTMLElement>('[role=status]')!;
  const saved = () => {
    input.readOnly = true;
    submit.disabled = true;
    status.textContent = 'Correct. Your writing check is saved.';
  };
  let earlierMiss = false;
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!matchAnswer(input.value, task.accepted).ok) {
      earlierMiss = true;
      status.textContent = 'Try again. Your game is already complete.';
      return;
    }
    submit.disabled = true;
    try {
      await putFirstAttempt({
        attemptId, profileId, gameId, taskId: task.id, modality: 'writing',
        outcome: earlierMiss ? 'assisted' : 'independent', occurredAt: Date.now(), contentVersion: '4.6',
      });
      if (form.isConnected) saved();
    } catch {
      submit.disabled = false;
      status.textContent = 'The answer was correct. Saving failed. Try again.';
    }
  };
  const back = container.querySelector<HTMLButtonElement>('#transfer-back');
  if (back && close) back.onclick = close;
  input.focus();
  void get('attempts', attemptId).then((previous) => {
    if (previous && form.isConnected) saved();
  }).catch(() => {});
}
