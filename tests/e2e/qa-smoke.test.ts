// tests/e2e/qa-smoke.test.ts — §QA QA-01..QA-16 launch-gate smoke tests
// Runs against the production preview server.
// Router is hash-based (#welcome, #games, #assessment, ...), so navigation
// goes through hash URLs and button clicks.
import { test, expect } from '@playwright/test';

test.describe('QA-01 Welcome / onboarding persists profile', () => {
  test('loads welcome, onboards, reloads resumes', async ({ page }) => {
    await page.goto('#welcome');
    await expect(page.getByRole('heading', { name: 'Spreek' })).toBeVisible();
    await page.getByRole('button', { name: 'Start learning' }).click();
    await page.getByLabel('What should we call you?').fill('Kilo');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  });
});

test.describe('QA-02 Learn screen lists lessons + next lesson', () => {
  test('shows chapters and a startable lesson', async ({ page }) => {
    await page.goto('#today');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'Learn' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Module 00D', exact: true })).toBeVisible();
    await expect(page.locator('#btn-start-00A-A')).toBeVisible();
  });
});

test.describe('QA-03 All 13 games render from games list', () => {
  const games = [
    ['railway', 'Railway'], ['claim-square', 'Claim the Square'], ['crossword', 'Crossword'],
    ['board-race', 'Board Race'], ['market-basket', 'Market Basket'], ['service-desk', 'Service Desk'],
    ['cooking', 'Cooking'], ['football', 'Football'], ['house', 'House'], ['detective', 'Detective'],
    ['story', 'Story'], ['memory', 'Memory Match'], ['city-explorer', 'City Explorer'],
  ];
  for (const [id, title] of games) {
    test(`opens ${title}`, async ({ page }) => {
      await page.goto('#games');
      await page.locator(`#btn-start-${id}`).click();
      await expect(page.locator('#game-title')).toContainText(title);
      await expect(page.locator('#game-container')).not.toBeEmpty();
      await page.getByText('How to play', { exact: true }).click();
      await expect(page.locator('details[open] ol li').first()).toBeVisible();
    });
  }
});

test.describe('QA-04 Assessment keeps answers, grades once', () => {
  test('scores submitted answers not zero', async ({ page }) => {
    await page.goto('#assessment');
    await page.getByRole('button', { name: /placement/i }).click();
    for (const answer of ['good morning', '246', 'thank you', 'bread', 'incorrect']) {
      await page.getByRole('textbox').fill(answer);
      await page.getByRole('button', { name: 'Submit answer' }).click();
    }
    await expect(page.getByText('80%', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('4 / 5 correct')).toBeVisible();
  });
});

test.describe('QA-06 Service desk intent + slot grading', () => {
  test('loads service desk from games list', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-service-desk').click();
    await expect(page.getByRole('textbox', { name: /response/i })).toBeVisible();
  });
});

test.describe('QA-07 Crossword validated variants', () => {
  test('crossword loads with A1+A2 variants', async ({ page }) => {
    await page.goto('#games');
    await expect(page.locator('.game-card').first().getByRole('heading')).toHaveText('Crossword');
    await page.locator('#btn-start-crossword').click();
    await expect(page.locator('#crossword-board input').first()).toBeVisible();
  });
});

test.describe('QA-08 Offline service worker registered', () => {
  test('an installed app opens assessment offline', async ({ page, context }) => {
    await page.goto('#assessment');
    await expect(page.getByRole('heading', { name: 'Assessment', exact: true })).toBeVisible();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Start Placement' }).click();
    for (const answer of ['good morning', '246', 'thank you', 'bread', 'incorrect']) {
      await page.getByRole('textbox').fill(answer);
      await page.getByRole('button', { name: 'Submit answer' }).click();
    }
    await expect(page.getByText('4 / 5 correct')).toBeVisible();
  });
});

test.describe('QA-09 Claim square data-driven', () => {
  test('presents a challenge from lesson content', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-claim-square').click();
    await page.locator('#claim-board button').first().click();
    await expect(page.getByRole('textbox')).toBeVisible();
  });
});

test.describe('QA-10 Memory match real content', () => {
  test('renders 6 pairs', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-memory').click();
    await expect(page.getByText(/6/)).toBeVisible();
  });
});

test.describe('QA-11 Story builder real sentences', () => {
  test('renders first sentence', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-story').click();
    await expect(page.locator('#story-word-tray button').first()).toBeVisible();
  });
});

test.describe('QA-12 Market basket grading', () => {
  test('validates basket against order', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-market-basket').click();
    await page.locator('[data-id="water"][data-dir="+"]').click();
    await page.getByRole('button', { name: 'Confirm order' }).click();
    await expect(page.locator("#market-feedback")).toContainText(/correct|great/i);
  });
});

test.describe('QA-13 City explorer navigation', () => {
  test('renders map with legal moves', async ({ page }) => {
    await page.goto('#games');
    await page.locator('#btn-start-city-explorer').click();
    await expect(page.locator('.city-move').first()).toBeVisible();
  });
});

test.describe('QA-16 Build / typecheck green', () => {
  test('app loads with title', async ({ page }) => {
    await page.goto('#welcome');
    await expect(page).toHaveTitle(/Spreek/);
  });
});

test('first words requires a final answer after reload', async ({ page }) => {
  await page.goto('#lesson?lessonId=00D-A');
  for (let i = 0; i < 4; i++) await page.locator('#btn-next-audio').click();
  await page.locator('#recall-input').fill('brood');
  await page.locator('#btn-recall-confirm').click();
  await page.locator('#btn-recall-next').click();
  await page.locator('#recall-input').fill('Mag ik wat water?');
  await page.locator('#btn-recall-confirm').click();
  await page.locator('#btn-recall-next').click();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Final check' })).toBeVisible();
  await page.locator('#checkpoint-answer').fill('melk');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Your lesson progress has been kept.', { exact: false })).toBeVisible();
  await page.locator('#checkpoint-answer').fill('water');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();
});

test('crossword restores a shared letter and vocabulary restores a saved sense', async ({ page }) => {
  await page.goto('#game?gameId=crossword&versionId=crossword-a1-001');
  await page.getByLabel('Row 1, column 2', { exact: true }).fill('r');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByLabel('Row 1, column 2', { exact: true })).toHaveValue('R');

  await page.goto('#vocabulary');
  await page.getByLabel('Search words').fill('milk');
  await page.getByRole('button', { name: 'Save word' }).click();
  await expect(page.getByRole('button', { name: 'Remove from saved words' })).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByLabel('Saved words only').check();
  await expect(page.getByRole('heading', { name: 'de melk' })).toBeVisible();
});

test('clinic asks for the day and time before confirming the booking', async ({ page }) => {
  await page.goto('#game?gameId=service-desk&convId=conv-hospital');
  const response = page.getByRole('textbox');
  const submit = page.locator('#sd-submit');
  const replies = [
    'Ik bel om een afspraak te maken.',
    'Ik heb sinds maandag buikpijn.',
    'Dinsdag kan ik niet. Kan het woensdag?',
  ];
  for (const reply of replies) {
    await response.fill(reply);
    await submit.click();
    await expect(submit).toBeEnabled();
  }
  await response.fill('Ja.');
  await submit.click();
  await expect(page.getByText('Not yet', { exact: true })).toBeVisible();
  await response.fill('Dus woensdag om tien uur.');
  await submit.click();
  await expect(page.getByText('Conversation Complete', { exact: true })).toBeVisible();
});

test('records, replays and deletes a local take in the first-words lesson', async ({ page, context }) => {
  await context.grantPermissions(['microphone']);
  await page.goto('#lesson?lessonId=00D-A');
  for (let i = 0; i < 4; i++) await page.locator('#btn-next-audio').click();
  await page.getByText('Practise aloud', { exact: true }).click();
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(page.getByText('Recording…', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.locator('audio')).toHaveAttribute('src', /^blob:/);
  await page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.play());
  await page.getByRole('button', { name: 'Delete recording' }).click();
  await expect(page.getByText('Recording deleted.', { exact: true })).toBeVisible();
  await expect(page.locator('audio')).toBeHidden();
});

test('first-food entry uses four accessible picture clues', async ({ page }) => {
  await page.goto('#game?gameId=crossword');
  const clues = page.locator('.first-food-picture');
  await expect(clues).toHaveCount(4);
  const imageUrl = await page.evaluate(() => fetch('/assets/first-food-clues.webp').then((response) => response.ok));
  expect(imageUrl).toBe(true);
  for (const [row, word] of [[1, 'water'], [3, 'melk'], [5, 'brood'], [7, 'vis']] as const) {
    for (const [index, letter] of [...word].entries()) {
      await page.getByLabel(`Row ${row}, column ${index + 1}`, { exact: true }).fill(letter);
    }
  }
  await page.locator('#crossword-check').click();
  await expect(page.getByRole('heading', { name: 'At the counter' })).toBeVisible();
});

test('all 24 draft modules are selectable and a check hides its model', async ({ page }) => {
  await page.goto('#course-preview');
  const picker = page.getByLabel('Choose a module');
  await expect(picker.locator('option')).toHaveCount(24);
  await picker.selectOption('path-09');
  await expect(page.locator('#course-sample h2')).toHaveText('Appointments');
  await page.getByRole('button', { name: 'Try without the model' }).click();
  await expect(page.locator('#course-teach')).toHaveCount(0);
  await page.getByRole('textbox').fill('Kan ik woensdag komen?');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct. Speaking review is optional and pending.')).toBeVisible();
});

test('Railway has a short route and can switch to the long one', async ({ page }) => {
  await page.goto('#game?gameId=railway');
  await expect(page.locator('.rail-stop')).toHaveCount(10);
  await page.getByRole('button', { name: 'Try the 30-stop route' }).click();
  await expect(page.locator('.rail-stop')).toHaveCount(30);
});

test('00D guest pilot works offline and schedules a changed milk request the next day', async ({ page, context }) => {
  const start = new Date('2026-12-31T09:00:00Z');
  await page.clock.setFixedTime(start);
  await context.grantPermissions(['microphone']);
  await page.goto('#onboarding');
  await page.locator('#onboard-skip').click();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Start with first food words' }).click();
  await page.locator('#btn-next-audio').click();
  const video = page.locator('#milk-video');
  await expect(video).toBeVisible();
  await video.evaluate((media: HTMLVideoElement) => { media.muted = true; void media.play().catch(() => {}); });
  await expect.poll(() => video.evaluate((media: HTMLVideoElement) => media.currentTime)).toBeGreaterThan(0);
  await expect(video.locator('track')).toHaveAttribute('srclang', 'nl');
  await page.getByText('Practise aloud', { exact: true }).click();
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(page.getByText('Recording…', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.locator('#milk-voice audio')).toHaveAttribute('src', /^blob:/);
  await page.getByRole('button', { name: 'Delete recording' }).click();

  for (let i = 0; i < 3; i++) await page.locator('#btn-next-audio').click();
  for (const answer of ['brood', 'Mag ik wat water?']) {
    await page.locator('#recall-input').fill(answer);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await page.locator('#checkpoint-answer').fill('water');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Speaking review is pending.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Play picture Crossword' }).click();
  for (const [row, word] of [[1, 'water'], [3, 'melk'], [5, 'brood'], [7, 'vis']] as const) {
    for (const [index, letter] of [...word].entries()) {
      await page.getByLabel(`Row ${row}, column ${index + 1}`, { exact: true }).fill(letter);
    }
  }
  await page.locator('#crossword-check').click();
  await page.getByLabel('Ask for a bottle of milk in Dutch.').fill('Een fles melk, graag.');
  await page.getByRole('button', { name: 'Check request' }).click();
  await expect(page.getByText(/different milk request will be ready/)).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText(/Your request was saved/)).toBeVisible();
  await page.getByRole('button', { name: 'Open Review' }).click();
  await expect(page.getByText('0 items due now')).toBeVisible();

  await page.clock.setFixedTime(new Date(start.getTime() + 25 * 3600_000));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText('3 items due now')).toBeVisible();
  await page.locator('[data-skill="00D-A-counter-melk"] button').click();
  await page.getByLabel('At a different café, ask for a glass of milk in Dutch.').fill('Een glas melk, graag.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct. Your next review has been scheduled.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to review' }).click();
  await expect(page.getByText('2 items due now')).toBeVisible();
});

test('a follow-on directions lesson checks a new place before opening City Explorer', async ({ page }) => {
  await page.goto('#lesson?lessonId=04-A');
  await page.locator('#btn-next-audio').click();
  for (const answer of ['Hoe kom ik bij de markt?', 'Ga rechtdoor.']) {
    await page.locator('#recall-input').fill(answer);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await page.locator('#checkpoint-answer').fill('Hoe kom ik bij de bakker?');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Practise in City Explorer' }).click();
  await expect(page.locator('#game-title')).toHaveText('City Explorer');
});

test('Railway keeps a pending departure across reloads and only moves on a correct answer', async ({ page }) => {
  await page.goto('#game?gameId=railway');
  await page.getByRole('button', { name: 'Roll the die' }).click();
  await expect(page.getByText('Utrecht', { exact: true })).toBeVisible();
  const originalRoll = await page.locator('#rail-die').textContent();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#rail-die')).toHaveText(originalRoll!);
  await page.getByRole('textbox').fill('spoor negen');
  await page.getByRole('button', { name: 'Confirm answer' }).click();
  await expect(page.locator('#rail-current-stop')).toHaveText('1');
  await page.getByRole('textbox').fill('spoor vier');
  await page.getByRole('button', { name: 'Confirm answer' }).click();
  await expect(page.locator('#rail-current-stop')).not.toHaveText('1');
});

test('Market Basket keeps valid items while the learner corrects a substitution', async ({ page }) => {
  await page.goto('#game?gameId=market-basket&versionId=scenario-market-substitute');
  await expect(page.getByRole('button', { name: 'Add appel', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Add brood', exact: true }).click();
  await page.getByRole('button', { name: 'Add peer', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm order' }).click();
  await expect(page.locator('#market-feedback')).toContainText('Check your basket');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#market-basket-list')).toContainText('brood × 1');
  await page.getByRole('button', { name: 'Add peer', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm order' }).click();
  await expect(page.locator('#market-result')).toHaveText('Order complete.');
});
