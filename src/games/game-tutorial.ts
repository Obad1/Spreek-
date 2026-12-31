import { esc } from '../types';

const tutorials: Record<string, readonly [question: string, correct: string, alternative: string, why: string]> = {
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

export function mountGameTutorial(container: HTMLElement, gameId: string): void {
  const tutorial = tutorials[gameId];
  if (!tutorial) return;
  const [prompt, correct, alternative, why] = tutorial;
  const options = gameId.length % 2 ? [correct, alternative] : [alternative, correct];
  container.innerHTML = `
    <fieldset>
      <legend>${esc(prompt)}</legend>
      ${options.map((option) => `<button class="btn btn-outline" type="button">${esc(option)}</button>`).join('')}
      <p role="status"></p>
    </fieldset>
  `;
  const status = container.querySelector<HTMLElement>('[role=status]')!;
  container.querySelectorAll('button').forEach((button) => {
    button.onclick = () => {
      status.textContent = button.textContent === correct ? `Correct. ${why}` : 'Try the other move. This practice round has no score.';
    };
  });
}
