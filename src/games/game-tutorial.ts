import { profileKey } from '../data/profile';
import { esc } from '../types';

type TutorialStep = readonly [question: string, correct: string, alternative: string, why: string];

const tutorials: Record<string, TutorialStep> = {
  crossword: ['A square belongs to a word across and a word down. What happens when you change its letter?', 'Both words use the new letter', 'Only the across word changes', 'The two clues share one square.'],
  railway: ['The display says “niet van spoor twee, maar van spoor zes”. Where do you go?', 'Spoor zes', 'Spoor twee', 'The information after maar replaces the old track.'],
  'claim-square': ['You answer correctly after using a hint. What do you earn?', 'Half credit', 'An immediate square on every assisted answer', 'Two correct assisted answers earn one square.'],
  'board-race': ['You roll four and answer with help. How far do you move?', 'Two spaces', 'Four spaces', 'A correct answer with a hint earns half the roll.'],
  'market-basket': ['The order contains twee peren. How many pears go in the basket?', 'Two', 'Three', 'Twee means two.'],
  'service-desk': ['The receptionist offers “woensdag om tien uur”. What should you confirm?', 'The day and the time', 'Only say yes', 'Repeat both details so the receptionist can check the booking.'],
  cooking: ['The chef says “Snijd de tomaat.” Choose the action.', 'Slice the tomato', 'Stir the tomato', 'Snijd is the command to cut or slice.'],
  football: ['The coach says “Speel naar links.” Which move fits?', 'Pass left', 'Pass right', 'Links means left.'],
  house: ['You hear “in de keuken”. Which room should you check?', 'The kitchen', 'The bedroom', 'Keuken means kitchen.'],
  detective: ['Two sources disagree. What do you do before choosing a conclusion?', 'Pin the source that supports the conclusion', 'Pick the first guess without a source', 'Use a clue that directly supports the claim.'],
  story: ['Which sentence puts the verb immediately after Morgen?', 'Morgen werk ik.', 'Morgen ik werk.', 'With Morgen first, werk comes before ik.'],
  memory: ['Which pair belongs together?', 'Melk and milk', 'Melk and bread', 'Match the Dutch word to its meaning.'],
  'city-explorer': ['The instruction says “rechtsaf”. Which direction do you choose?', 'Right', 'Left', 'Rechtsaf means turn right.'],
};

const secondMoves: Record<string, TutorialStep> = {
  crossword: ['You fill a word and its picture still points to a different item. What do you do?', 'Check the clue and edit the word', 'Clear the entire board', 'You can fix an individual word and keep the rest of the board.'],
  railway: ['You submit the wrong platform. What can you do next?', 'Try a different answer at the same stop', 'Roll again to skip the question', 'The train stays at the stop until the answer is correct.'],
  'claim-square': ['Your opponent has two marks in a row. Which free tile should you try?', 'The tile that can block the row', 'Any tile off that row', 'Claiming the open tile blocks the opponent’s line.'],
  'board-race': ['A challenge is still open after the roll. How do you move?', 'Answer the challenge', 'Roll a second time', 'The answer determines whether the cart moves.'],
  'market-basket': ['You added one item too many. What should you do?', 'Remove one with the minus button', 'Restart the whole order', 'Adjust only the quantity that needs changing.'],
  'service-desk': ['The receptionist did not hear the day. What do you do?', 'Say the requested day clearly', 'Change the entire booking', 'Clarify the missing detail before moving on.'],
  cooking: ['The instruction says “roer”. What should you do?', 'Stir', 'Slice', 'Roer is the command to stir.'],
  football: ['A pass sends the ball to a teammate. What changes?', 'Which player has the ball', 'The team immediately scores', 'The ball changes hands. Scoring requires a goal.'],
  house: ['The instruction says “links van de tafel”. Which side matters?', 'Left of the table', 'Left of the door', 'The table is the point of reference.'],
  detective: ['A café receipt tells you when coffee was bought. Does it prove a platform change?', 'No. Look for a departure update', 'Yes. Any time on a receipt proves the change', 'Look for evidence about the train itself.'],
  story: ['One word is out of place. What do you do?', 'Edit the order and check again', 'Submit an incomplete sentence', 'Keep the complete sentence while correcting its order.'],
  memory: ['Two cards do not match. What happens next?', 'They turn back before the next pair', 'They count as a match anyway', 'Use what you remember about their positions on the next turn.'],
  'city-explorer': ['You reach the wrong landmark. What can you try?', 'Check the instruction and choose a connected route', 'Jump straight to the destination', 'Move along the streets between landmarks.'],
};

export function mountGameTutorial(container: HTMLElement, gameId: string): void {
  const first = tutorials[gameId];
  const second = secondMoves[gameId];
  if (!first || !second) return;
  const steps = [first, second];
  const key = profileKey(`game-tour:v1:${gameId}`);
  let index = 0;
  try { if (localStorage.getItem(key) === '1') index = 1; } catch { /* Practice is still available. */ }

  function saveStep(value: string): void {
    try { localStorage.setItem(key, value); } catch { /* Practice is still available. */ }
  }

  function render(): void {
    const [prompt, correct, alternative, why] = steps[index];
    const options = (gameId.length + index) % 2 ? [correct, alternative] : [alternative, correct];
    container.innerHTML = `
      <fieldset>
        <legend>${esc(prompt)}</legend>
        <p>Practice move ${index + 1} of ${steps.length}</p>
        ${options.map((option) => `<button class="btn btn-outline tour-option" type="button">${esc(option)}</button>`).join('')}
        <p role="status"></p>
        <button class="btn btn-outline" type="button" id="tour-next" hidden>${index + 1 === steps.length ? 'Finish practice' : 'Next practice move'}</button>
        <button class="btn btn-outline" type="button" id="tour-skip">Skip practice</button>
      </fieldset>`;
    const status = container.querySelector<HTMLElement>('[role=status]')!;
    const next = container.querySelector<HTMLButtonElement>('#tour-next')!;
    container.querySelectorAll<HTMLButtonElement>('.tour-option').forEach((button) => {
      button.onclick = () => {
        const passed = button.textContent === correct;
        status.textContent = passed ? `Correct. ${why}` : 'Try the other move. This practice round has no score.';
        next.hidden = !passed;
      };
    });
    const finish = (message: string) => {
      saveStep('0');
      container.innerHTML = `<p role="status">${esc(message)}</p><button class="btn btn-outline" type="button">Replay practice</button>`;
      const replay = container.querySelector('button')!;
      replay.onclick = () => { index = 0; render(); container.querySelector('button')?.focus(); };
      replay.focus();
    };
    next.onclick = () => {
      if (index + 1 === steps.length) { finish('Practice complete. You can play the game below.'); return; }
      index++;
      saveStep(String(index));
      render();
      container.querySelector('button')?.focus();
    };
    container.querySelector<HTMLButtonElement>('#tour-skip')!.onclick = () => finish('Practice skipped. You can play the game below.');
  }

  render();
}
