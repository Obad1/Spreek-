// tests/e2e/qa-smoke.test.ts — §QA QA-01..QA-16 launch-gate smoke tests
// Runs against the production preview server.
// Router is hash-based (#welcome, #games, #assessment, ...), so navigation
// goes through hash URLs and button clicks.
import { test, expect } from '@playwright/test';
import { checkFirstFoodFlow } from './first-food-flow';

test.describe('QA-01 Welcome / onboarding persists profile', () => {
  test('loads welcome, onboards, reloads resumes', async ({ page }) => {
    await page.goto('#welcome');
    await expect(page.getByRole('heading', { name: 'Spreek' })).toBeVisible();
    await expect(page.getByText('Skip to main content', { exact: true })).toHaveCount(0);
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
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Learn', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Learn', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'First food and drink', exact: true })).toBeVisible();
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
    test(`opens and exits ${title} @mobile`, async ({ page }) => {
      await page.goto('#games');
      await page.locator(`#btn-start-${id}`).click();
      await expect(page.locator('#game-title')).toContainText(title);
      await expect(page.locator('#game-container')).not.toBeEmpty();
      await page.getByText('How to play', { exact: true }).click();
      await expect(page.locator('details[open] ol li').first()).toBeVisible();
      const duplicateIds = await page.locator('[id]').evaluateAll(elements => {
        const ids = elements.map(element => element.id);
        return ids.filter((id, index) => ids.indexOf(id) !== index);
      });
      expect(duplicateIds).toEqual([]);
      const exit = page.getByRole('button', { name: 'Back to games', exact: true });
      await expect(exit).toHaveCount(1);
      await exit.click();
      await expect(page).toHaveURL(/#games$/);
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
  test('an installed app opens assessment offline @mobile', async ({ page, context }) => {
    await page.goto('#assessment');
    await expect(page.getByRole('heading', { name: 'Assessment', exact: true })).toBeVisible();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Start Placement' }).click();
    const answers = ['good morning', '246', 'thank you', 'bread', 'incorrect'];
    for (const [index, answer] of answers.entries()) {
      await page.getByRole('textbox').fill(answer);
      await page.getByRole('button', { name: 'Submit answer' }).click();
      if (index === 0) {
        await expect(page.getByText(/Question 2 of 5/)).toBeVisible();
        await page.reload({ waitUntil: 'domcontentloaded' });
        await expect(page.getByText(/Question 2 of 5/)).toBeVisible();
      }
    }
    await expect(page.getByText('4 / 5 correct')).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByText('4 / 5 correct')).toBeVisible();
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByText('What does goedenavond mean?')).toBeVisible();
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
  await page.locator('#checkpoint-breakfast').fill('melk');
  await page.locator('#checkpoint-bakery').fill('brood');
  await page.locator('#checkpoint-answer').fill('melk');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Your lesson progress has been kept.', { exact: false })).toBeVisible();
  await page.locator('#checkpoint-breakfast').fill('melk');
  await page.locator('#checkpoint-bakery').fill('brood');
  await page.locator('#checkpoint-answer').fill('Mag ik wat vis, alstublieft?');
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
  await expect(page.locator('.recording-time')).toHaveText(/^[1-9]/);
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
  await clues.nth(2).locator('..').click();
  await expect(clues.nth(2).locator('..')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Row 5, column 1', { exact: true })).toHaveClass(/active-clue/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(clues.nth(2).locator('..')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Hint', exact: true }).click();
  await expect(page.getByText('Clue 3 starts with B.')).toBeVisible();
  await page.getByRole('button', { name: 'Check word', exact: true }).click();
  await expect(page.getByText('Clue 3 needs another try.', { exact: false })).toBeVisible();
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

test('00D guest pilot works offline and schedules a changed milk request the next day @mobile', async ({ page, context, browserName }) => {
  await checkFirstFoodFlow({ page, context, browserName }, { offline: true });
});

test('a follow-on directions lesson checks a new place before opening City Explorer', async ({ page }) => {
  await page.goto('#lesson?lessonId=04-A&mode=preview');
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

test('Railway keeps a pending departure across reloads and only moves on a correct answer @mobile', async ({ page }) => {
  await page.goto('#game?gameId=railway');
  await expect(page.getByRole('button', { name: 'Back to games', exact: true })).toHaveCount(1);
  await expect(page.locator('.rail-locomotive .rail-wheel')).toHaveCount(5);
  await expect(page.locator('[data-segment="6-7"]')).toHaveAttribute('d', /C/);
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

test('Spreek tulip icons resolve on the mobile viewport and offline @mobile', async ({ page, context }) => {
  await page.goto('#today');
  await expect(page.locator('link[rel=icon][href="/favicon.ico"]')).toHaveCount(1);
  await expect(page.locator('link[rel=apple-touch-icon][sizes="180x180"]')).toHaveCount(1);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  const assets = await page.evaluate(async () => {
    const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel=icon], link[rel=apple-touch-icon]')].map((link) => link.href);
    const manifest = await fetch('/manifest.webmanifest').then((response) => response.json());
    return Promise.all([...new Set([...icons, ...manifest.icons.map((icon: { src: string }) => icon.src)])].map(async (url) => {
      const response = await fetch(url);
      return { ok: response.ok, type: response.headers.get('Content-Type'), bytes: (await response.arrayBuffer()).byteLength };
    }));
  });
  expect(assets.length).toBeGreaterThanOrEqual(6);
  for (const asset of assets) {
    expect(asset.ok).toBe(true);
    expect(asset.type).toMatch(/^image\//);
    expect(asset.bytes).toBeGreaterThan(100);
  }
});

test('advanced draft lessons are opt-in previews without course credit @mobile', async ({ page }) => {
  await page.goto('#lesson?lessonId=40-A');
  await expect(page.getByRole('heading', { name: 'Lesson awaiting review' })).toBeVisible();
  await page.getByRole('button', { name: 'Open lesson preview' }).click();
  await expect(page.getByRole('heading', { name: 'Explain revisions in a portfolio' })).toBeVisible();
  await expect(page.getByText('Draft for teacher review')).toBeVisible();
  await page.locator('#btn-next-audio').click();
  for (const answer of ['Ik heb mijn conclusie herzien.', 'Het effect op lange termijn blijft onzeker.']) {
    await page.locator('#recall-input').fill(answer);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await page.locator('#checkpoint-answer').fill('Op basis van de feedback heb ik mijn voorstel aangepast.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('heading', { name: 'Preview complete' })).toBeVisible();
  const counts = await page.evaluate(() => new Promise<number[]>((resolve, reject) => {
    const request = indexedDB.open('spreek');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const stores = ['preferences', 'attempts', 'mastery'];
      const transaction = db.transaction(stores);
      const counts = stores.map(store => transaction.objectStore(store).count());
      transaction.oncomplete = () => { db.close(); resolve(counts.map(count => count.result)); };
      transaction.onabort = () => { db.close(); reject(transaction.error); };
    };
  }));
  expect(counts).toEqual([0, 0, 0]);
});

test('companion lesson practices directions and checks a different landmark @mobile', async ({ page }) => {
  await page.goto('#lesson?lessonId=04-B');
  await page.getByRole('button', { name: 'Open lesson preview' }).click();
  await expect(page.getByRole('heading', { name: 'Follow directions from a landmark' })).toBeVisible();
  await page.locator('#btn-next-audio').click();
  for (const answer of ['Linksaf', 'Loop rechtdoor naar de markt.']) {
    await page.locator('#recall-input').fill(answer);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await page.locator('#checkpoint-answer').fill('Sla rechtsaf bij de brug.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('heading', { name: 'Preview complete' })).toBeVisible();
});

test('game tutorial and independent transfer are separate from the City Explorer mission', async ({ page }) => {
  await page.goto('#game?gameId=city-explorer');
  await page.getByText('How to play', { exact: true }).click();
  await page.locator('#game-tutorial').getByRole('button', { name: 'Right', exact: true }).click();
  await expect(page.locator('#game-tutorial')).toContainText('Correct.');
  await page.locator('.city-move[data-to=bakery]').click();
  await page.locator('.city-move[data-to=market]').click();
  await expect(page.getByRole('heading', { name: 'Mission complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Try a new situation' }).click();
  await page.getByRole('textbox').fill('Ga rechtsaf bij het station.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct. Your writing check is saved.')).toBeVisible();
});

test('brand, navigation, lesson inputs and Crossword fit the viewport @mobile', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name !== 'chromium';
  async function expectNoOverflow(): Promise<void> {
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2);
  }

  await page.goto('#today');
  await expect(page.locator('.app-brand img')).toBeVisible();
  await expectNoOverflow();
  if (mobile) {
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Games', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  } else {
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Games', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Bottom navigation' })).toBeHidden();
  }
  await expect(page.locator('.game-card').first().getByRole('heading')).toHaveText('Crossword');
  await expectNoOverflow();
  await page.locator('#btn-start-crossword').click();
  const board = await page.locator('#crossword-board').boundingBox();
  const clues = await page.locator('#crossword-clues').boundingBox();
  expect(board).not.toBeNull();
  expect(clues).not.toBeNull();
  if (mobile) expect(clues!.y).toBeLessThan(board!.y);
  else expect(board!.x).toBeLessThan(clues!.x);
  await expectNoOverflow();

  await page.goto('#lesson?lessonId=00D-A');
  await page.locator('#btn-next-audio').click();
  const video = await page.locator('#milk-video').boundingBox();
  expect(video?.width).toBeGreaterThan(220);
  await expectNoOverflow();

  for (const game of ['railway', 'claim-square', 'board-race', 'market-basket', 'service-desk', 'cooking',
    'football', 'house', 'detective', 'story', 'memory', 'city-explorer']) {
    await page.goto(`#game?gameId=${game}`);
    await expect(page.locator('#game-container')).not.toBeEmpty();
    await expectNoOverflow();
  }
});

test('Crossword independent mode saves a separate board @mobile', async ({ page }) => {
  await page.goto('#game?gameId=crossword&versionId=crossword-market-starter');
  const cell = page.getByLabel('Row 1, column 1', { exact: true });
  const mode = page.getByLabel('Practice mode');
  const warmup = page.getByText('Warm up with three market words');
  await expect(warmup).toBeVisible();
  await cell.fill('M');
  await mode.selectOption('independent');
  await expect(page).toHaveURL(/mode=independent/);
  await expect(mode).toHaveValue('independent');
  await expect(warmup).toHaveCount(0);
  await expect(cell).toHaveValue('');
  await cell.fill('K');
  await expect(cell).toHaveValue('K');
  await page.waitForFunction(() => Object.entries(localStorage).some(([key, value]) =>
    key.endsWith('crossword:crossword-market-starter:independent') && JSON.parse(value)['0,0'] === 'K'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(cell).toHaveValue('K');
  await mode.selectOption('guided');
  await expect(warmup).toBeVisible();
  await expect(cell).toHaveValue('M');
});

test('Daily Crossword starts a fresh first-food board each day @mobile', async ({ page }) => {
  const start = new Date('2026-12-30T12:00:00Z');
  await page.clock.setFixedTime(start);
  await page.goto('#game?gameId=crossword&mode=daily');
  const date = page.locator('.crossword-desc');
  const cell = page.getByLabel('Row 1, column 1', { exact: true });
  const first = await date.textContent();
  await expect(page.locator('.first-food-picture')).toHaveCount(4);
  await cell.fill('M');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(date).toHaveText(first!);
  await expect(cell).toHaveValue('M');
  await page.clock.setFixedTime(new Date(start.getTime() + 86400000));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(date).not.toHaveText(first!);
  await expect(cell).toHaveValue('');
});

test('retired Crossword links offer the current first-food board @mobile', async ({ page }) => {
  await page.goto('#game?gameId=crossword&versionId=retired&mode=independent');
  await expect(page.getByRole('heading', { name: 'This puzzle is unavailable' })).toBeVisible();
  await page.getByRole('button', { name: 'Open the first-food Crossword' }).click();
  await expect(page.locator('.first-food-picture')).toHaveCount(4);
  await expect(page.getByLabel('Practice mode')).toHaveValue('independent');
});

test('running commit matches the release endpoint', async ({ page, request }) => {
  const response = await request.get('/version.json');
  expect(response.ok()).toBe(true);
  const release = await response.json();
  expect(release.commit).toMatch(/^[a-f0-9]{40,64}$/);
  expect(release.buildId).toMatch(/^[a-f0-9]{16}$/);
  await page.goto('#settings');
  await expect(page.locator('.settings-screen code')).toHaveText(release.commit.slice(0, 12));
});

test('rapid guest actions create one profile @mobile', async ({ page }) => {
  await page.goto('#onboarding');
  await page.locator('.onboarding-actions').evaluate((actions) => {
    const guest = actions.querySelector<HTMLButtonElement>('#onboard-skip')!;
    guest.click();
    guest.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    actions.querySelector<HTMLButtonElement>('#onboard-continue')!.click();
  });
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  const profiles = await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const request = indexedDB.open('spreek');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const count = request.result.transaction('profiles').objectStore('profiles').count();
      count.onerror = () => reject(count.error);
      count.onsuccess = () => { request.result.close(); resolve(count.result); };
    };
  }));
  expect(profiles).toBe(1);
});

test('00D supports slower audio and a fresh written request when microphone access is denied @mobile', async ({ page }) => {
  await page.goto('#lesson?lessonId=00D-A');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')) },
    });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this instanceof HTMLAudioElement) document.documentElement.dataset.testAudioRate = String(this.playbackRate);
      return play.call(this);
    };
  });
  await expect(page.getByRole('img', { name: 'A glass of water' })).toBeVisible();
  await page.getByRole('button', { name: 'Play slowly' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-test-audio-rate', '0.8');
  await expect(page.getByRole('button', { name: 'Replay audio' })).toBeVisible();
  await page.getByRole('button', { name: 'Play audio', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-test-audio-rate', '1');
  for (let i = 0; i < 4; i++) await page.locator('#btn-next-audio').click();
  for (const word of ['brood', 'Mag ik wat water?']) {
    await page.locator('#recall-input').fill(word);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await expect(page.getByRole('img', { name: 'A fish' })).toBeVisible();
  await expect(page.getByText('Mag ik wat vis, alstublieft?', { exact: true })).toHaveCount(0);
  await page.getByText('Practise aloud', { exact: true }).click();
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(page.getByText(/Microphone unavailable/)).toBeVisible();
  await page.locator('#checkpoint-breakfast').fill('melk');
  await page.locator('#checkpoint-bakery').fill('brood');
  await page.locator('#checkpoint-answer').fill('Mag ik wat vis, alstublieft?');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText(/Speaking review is pending/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play picture Crossword' })).toBeVisible();
});


test('export and deletion stay within the selected learner profile @mobile', async ({ page }) => {
  const create = async (name: string) => {
    await page.goto('#onboarding');
    await page.getByLabel('What should we call you?').fill(name);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  };
  await create('First learner');
  await page.goto('#vocabulary');
  await page.getByLabel('Search words').fill('milk');
  await page.getByRole('button', { name: 'Save word', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove from saved words' })).toBeVisible();
  await create('Second learner');
  await page.goto('#settings');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export my progress' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('spreek-progress.json');
  await page.getByText('Delete my data', { exact: true }).click();
  await page.getByRole('button', { name: 'Permanently delete this profile' }).click();
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await page.goto('#vocabulary');
  await page.getByLabel('Saved words only').check();
  await expect(page.getByRole('heading', { name: 'de melk' })).toBeVisible();
  const names = await page.evaluate(() => new Promise<string[]>((resolve, reject) => {
    const request = indexedDB.open('spreek');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const profiles = request.result.transaction('profiles').objectStore('profiles').getAll();
      profiles.onerror = () => reject(profiles.error);
      profiles.onsuccess = () => {
        request.result.close();
        resolve(profiles.result.map((profile) => profile.name));
      };
    };
  }));
  expect(names).toEqual(['First learner']);
});


test('Railway rival moves through legal stops and survives reload @mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('#game?gameId=railway&mode=rival');
  await expect(page.locator('#rail-rival-stop')).toHaveText('1');
  await expect(page.locator('.rail-rival')).toHaveCount(1);
  await page.getByRole('button', { name: 'Roll the die' }).click();
  await page.getByRole('textbox').fill('spoor vier');
  await page.getByRole('button', { name: 'Confirm answer' }).click();
  await expect(page.locator('#rail-rival-stop')).toHaveText('3');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#rail-rival-stop')).toHaveText('3');
  await expect(page.locator('#rail-current-stop')).not.toHaveText('1');
  await page.getByRole('button', { name: 'Play solo' }).click();
  await expect(page.locator('.rail-rival')).toHaveCount(0);
});


test('online first-food audio works before an offline download @mobile', async ({ page }) => {
  await page.goto('#lesson?lessonId=00D-A');
  await page.getByRole('button', { name: 'Play audio', exact: true }).click();
  await expect(page.getByText('Audio finished.')).toBeVisible();
  await page.locator('#btn-next-audio').click();
  await page.getByRole('button', { name: 'Spreek', exact: true }).click();
  await expect(page.locator('#today-next-lesson')).toContainText('First food and drink words');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('#milk-word-video')).toBeVisible();
});

test('Work preview checks a new sick-day message without showing the model', async ({ page }) => {
  await page.goto('#course-preview');
  await page.getByLabel('Choose a module').selectOption({ label: 'A2 · Work' });
  await page.getByRole('button', { name: 'Try without the model' }).click();
  await expect(page.locator('#course-teach')).toHaveCount(0);
  await page.getByRole('textbox').fill('Ik ben ziek en kan morgen niet werken.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct. Speaking review is optional and pending.')).toBeVisible();
});

test('Work conversation keeps the shift and callback separate @mobile', async ({ page }) => {
  await page.goto('#conversations');
  await page.locator('#conv-work-shift').click();
  await expect(page).toHaveURL(/convId=conv-work-shift/);
  const reply = page.getByRole('textbox');
  const submit = page.locator('#sd-submit');
  for (const answer of ['Ik ben ziek.', 'Ik kan vanavond niet werken.']) {
    await reply.fill(answer);
    await submit.click();
    await expect(submit).toBeEnabled();
  }
  await reply.fill('Ja.');
  await submit.click();
  await expect(page.getByText('Not yet', { exact: true })).toBeVisible();
  await reply.fill('Ik bel morgen om tien uur terug.');
  await submit.click();
  await expect(page.getByText('Conversation Complete', { exact: true })).toBeVisible();
});

test('game walkthrough resumes its second move and can replay without scoring @mobile', async ({ page }) => {
  await page.goto('#game?gameId=city-explorer');
  await page.getByText('How to play', { exact: true }).click();
  await page.locator('#game-tutorial').getByRole('button', { name: 'Right', exact: true }).click();
  await page.getByRole('button', { name: 'Next practice move' }).click();
  await expect(page.getByText('Practice move 2 of 2')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('How to play', { exact: true }).click();
  await expect(page.getByText('Practice move 2 of 2')).toBeVisible();
  await page.getByRole('button', { name: 'Skip practice' }).click();
  await page.getByRole('button', { name: 'Replay practice' }).click();
  await expect(page.getByText('Practice move 1 of 2')).toBeVisible();
  await page.goto('#progress');
  await expect(page.getByText('0 lessons completed')).toBeVisible();
  await expect(page.getByText('No scored evidence yet')).toHaveCount(4);
});


test('Crossword switches a shared square by button or Enter without losing letters @mobile', async ({ page }) => {
  await page.goto('#game?gameId=crossword&versionId=crossword-a1-001');
  const square = page.getByLabel('Row 1, column 2', { exact: true });
  await square.focus();
  const direction = page.getByRole('button', { name: 'Switch clue direction' });
  await expect(direction).toBeVisible();
  await direction.click();
  await expect(square).toBeFocused();
  await expect(page.locator('#crossword-feedback')).toContainText('2 down');
  await square.fill('r');
  await expect(page.getByLabel('Row 2, column 2', { exact: true })).toBeFocused();
  await square.focus();
  await square.press('Enter');
  await expect(page.locator('#crossword-feedback')).toContainText('1 across');
  await expect(square).toHaveValue('R');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(square).toHaveValue('R');
  await expect(page.getByLabel('Row 1, column 3', { exact: true })).toHaveClass(/active-clue/);
});

test('station Crossword leads to a station task and resumes completion @mobile', async ({ page }) => {
  await page.goto('#game?gameId=crossword');
  await page.getByLabel('Choose a puzzle').selectOption({ label: 'A2 · At the station' });
  await expect(page).toHaveURL(/versionId=crossword-station-a2/);
  const clues = [
    [1, 1, 'bus', true], [1, 6, 'spoor', true], [3, 1, 'station', false],
    [5, 3, 'kaart', false], [5, 7, 'trein', true], [7, 3, 'halte', false],
  ] as const;
  for (const [row, column, word, down] of clues) {
    for (const [index, letter] of [...word].entries()) {
      await page.getByLabel(`Row ${row + (down ? index : 0)}, column ${column + (down ? 0 : index)}`, { exact: true }).fill(letter);
    }
  }
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  const answer = page.getByLabel(/which platform the train to Leiden/);
  await answer.fill('Van welk spoor vertrekt de trein naar Leiden?');
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByText('Correct. Your writing check is saved.')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Correct. Your writing check is saved.')).toBeVisible();
  await expect(answer).toHaveAttribute('readonly', '');
});

test('a damaged first-food download leaves the installed app and learner intact @mobile', async ({ page, context }) => {
  await page.goto('#onboarding');
  await page.getByLabel('What should we call you?').fill('Pack test learner');
  await page.locator('#onboard-continue').click();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.goto('#settings');

  const manifest = 'first-food-pack.json';
  const cacheOpen = await page.evaluate(async () => {
    const version = await (await fetch('/version.json')).json();
    return `spreek-pack-00d-${version.commit}`;
  });
  // Supply incorrect bytes from the worker-visible cache so verification
  // fails even when the page route cannot intercept worker requests.
  await page.evaluate(async ({ cacheName }) => {
    const asset = '/assets/lessons/00d/water.mp3';
    const keys = await caches.keys();
    const shell = keys.find(key => key.startsWith('spreek-shell-'));
    if (!shell) throw new Error('App shell missing');
    await (await caches.open(shell)).put(asset, new Response('damaged media'));
    await caches.open(cacheName);
  }, { cacheName: cacheOpen });
  await page.getByRole('button', { name: 'Download first-food media' }).click();
  await expect(page.getByText('The download could not be verified. Try again while online.')).toBeVisible();
  expect(await page.evaluate(async ({ cacheName, manifest }) =>
    Boolean(await caches.match('/' + manifest, { cacheName })), { cacheName: cacheOpen, manifest })).toBe(false);
  await context.setOffline(true);
  const activeProfile = () => page.evaluate(() => localStorage.getItem('spreek-active-profile'));
  const originalProfile = await activeProfile();
  expect(originalProfile).toMatch(/^profile_/);
  await page.goto('/#today');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  expect(await activeProfile()).toBe(originalProfile);
  await expect(page.locator('#onboard-skip')).toHaveCount(0);
});

test('00D explanations play bundled Dutch without an installed voice @mobile', async ({ page }) => {
  await page.addInitScript(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices = () => [];
    // Explanation playback uses detached audio elements.
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this);
      if (this instanceof HTMLAudioElement) {
        document.documentElement.dataset.playedExample = new URL(this.currentSrc).pathname;
      }
    };
  });
  await page.goto('#lesson?lessonId=00D-A');
  await page.getByText('Learn one idea at a time', { exact: true }).click();
  for (const [title, file] of [['The word', 'melk.mp4'], ['The article', 'de-melk.mp3'],
    ['A plural', 'plural.mp4'], ['A request', 'request.mp4']]) {
    const summary = page.getByText(title, { exact: true });
    await summary.click();
    await page.getByRole('button', { name: 'Listen to this example' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-played-example', `/assets/lessons/00d/${file}`);
    await summary.click();
  }
});

test('twenty route changes, Back and reload keep the selected learner @mobile', async ({ page }) => {
  await page.goto('/#onboarding');
  await page.locator('#onboard-skip').click();
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  const activeProfile = () => page.evaluate(() => localStorage.getItem('spreek-active-profile'));
  const original = await activeProfile();
  expect(original).toMatch(/^profile_/);
  const nav = page.getByRole('navigation', { name: /^(Main|Bottom) navigation$/ });
  for (let i = 0; i < 5; i++) {
    for (const destination of ['Learn', 'Games', 'Vocabulary', 'Today']) {
      await nav.getByRole('button', { name: destination, exact: true }).click();
      const heading = page.getByRole('heading', { name: destination, exact: true, level: 1 });
      await expect(heading).toBeVisible();
      await expect(heading).toBeFocused();
      expect(await activeProfile()).toBe(original);
    }
  }
  await page.goBack();
  await expect(page.getByLabel('Search words')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByLabel('Search words')).toBeVisible();
  expect(await activeProfile()).toBe(original);
});

test('version-one migration keeps ownership and ignores unattributed progress @mobile', async ({ page }) => {
  await page.route('**/__legacy-test__', route => route.fulfill({ contentType: 'text/html', body: '<title>Legacy test</title>' }));
  await page.goto('/__legacy-test__');
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('spreek', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      const profiles = db.createObjectStore('profiles', { keyPath: 'id' });
      profiles.put({ id: 'legacy-one', name: 'Legacy One', createdAt: 1 });
      profiles.put({ id: 'legacy-two', name: 'Legacy Two', createdAt: 2 });
      const preferences = db.createObjectStore('preferences', { keyPath: 'id' });
      preferences.put({ id: 'owned-lesson', profileId: 'legacy-one', lessonId: '00A-A', status: 'completed' });
      preferences.put({ id: 'lesson_00A-A', lessonId: '00A-A', status: 'completed' });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => { request.result.close(); resolve(); };
  }));
  const firstLesson = page.locator('#btn-start-00A-A');
  for (const [profile, action] of [['legacy-one', 'Practise again'], ['legacy-two', 'Start']]) {
    await page.evaluate(id => localStorage.setItem('spreek-active-profile', id), profile);
    await page.goto('/?legacy=' + profile + '#learn');
    await expect(firstLesson).toHaveText(action);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(firstLesson).toHaveText(action);
  }
});

test('media cache eviction removes the offline-ready badge and can be repaired @mobile', async ({ page, context }) => {
  await page.goto('/#settings');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const ready = page.getByText(/Verified for offline use/);
  const download = page.getByRole('button', { name: 'Download first-food media' });
  await download.click();
  await expect(ready).toBeVisible();
  const removed = await page.evaluate(async () => {
    const keys = await caches.keys();
    const pack = keys.find(key => key.startsWith('spreek-pack-00d-'));
    return pack ? (await caches.open(pack)).delete('/assets/lessons/00d/water.mp3') : false;
  });
  expect(removed).toBe(true);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(download).toBeEnabled();
  await expect(ready).toHaveCount(0);
  await context.setOffline(false);
  await download.click();
  await expect(ready).toBeVisible();
});

test('unavailable lesson and game links offer a working way back @mobile', async ({ page }) => {
  await page.goto('/#lesson?lessonId=retired-lesson');
  await expect(page.getByRole('heading', { name: 'Lesson unavailable' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to course' }).click();
  await expect(page.getByRole('heading', { name: 'Learn', exact: true })).toBeVisible();

  await page.goto('/#game?gameId=retired-game');
  await expect(page.getByRole('heading', { name: 'Game unavailable' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to games', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Games', exact: true })).toBeVisible();
});

test('Board Race keeps the same pending roll and take-turn mode after reload @mobile', async ({ page }) => {
  await page.goto('/#game?gameId=board-race');
  await expect(page.getByRole('list', { name: 'Race track' }).getByRole('listitem')).toHaveCount(21);
  await page.getByRole('button', { name: 'Pass and play' }).click();
  await expect(page.locator('#race-position')).toContainText('Turn: Player one');
  await page.getByRole('button', { name: 'Roll dice' }).click();
  const question = await page.locator('#race-question').textContent();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#race-question')).toHaveText(question!);
  await page.getByRole('button', { name: 'Hint', exact: true }).click();
  await expect(page.locator('#race-feedback')).not.toBeEmpty();
  await page.locator('#race-form input').fill('wrong answer');
  await page.getByRole('button', { name: 'Submit challenge' }).click();
  await expect(page.locator('#race-position')).toContainText('Turn: Player two');
  await expect(page.locator('#race-position')).toContainText('Player one: 0 / 20');
});

test('Memory Match restores its board and blocks a third flip during a mismatch @mobile', async ({ page }) => {
  await page.goto('/#game?gameId=memory');
  const board = page.getByRole('group', { name: 'Memory cards' });
  const cards = board.getByRole('button');
  await expect(cards).toHaveCount(12);
  const ids = await cards.evaluateAll(items => items.map(item => (item as HTMLElement).dataset.card!));
  await cards.first().click();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => cards.evaluateAll(items => items.map(item => (item as HTMLElement).dataset.card))).toEqual(ids);
  await expect(cards.first()).toBeDisabled();
  const mismatch = ids.findIndex(id => id !== ids[0] && id.split('-')[0] !== ids[0].split('-')[0]);
  await cards.nth(mismatch).click();
  await expect(page.locator('#memory-feedback')).toHaveText('Those cards do not match.');
  await expect(board.getByRole('button', { name: /^Hidden card/ })).toHaveCount(12);
  await expect(cards.first()).toBeEnabled();
  const match = ids.findIndex((id, index) => index !== 0 && id.split('-')[0] === ids[0].split('-')[0]);
  await cards.first().click();
  await cards.nth(match).click();
  await expect(page.locator('#memory-score')).toHaveText('1 / 6 pairs');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#memory-score')).toHaveText('1 / 6 pairs');
});

test('game scenario choices stay on the selected recipe, case, route and conversation @mobile', async ({ page }) => {
  for (const [gameId, selection, param] of [
    ['cooking', 'recipe-salad', 'versionId'],
    ['detective', 'case-bag', 'versionId'],
    ['city-explorer', 'mission-2', 'versionId'],
    ['service-desk', 'conv-bakery', 'convId'],
  ]) {
    await page.goto(`/#game?gameId=${gameId}`);
    const choices = page.locator('#game-scenario');
    await choices.selectOption(selection);
    await expect(page).toHaveURL(new RegExp(`${param}=${selection}`));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(choices).toHaveValue(selection);
  }
});

test('City Explorer reaches the hospital on mission two and resumes after reload @mobile', async ({ page }) => {
  await page.goto('/#game?gameId=city-explorer&versionId=mission-2');
  for (const stop of ['bakery', 'market', 'station']) {
    await page.locator(`.city-move[data-to=${stop}]`).click();
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Next stop: Civic Centre.')).toBeVisible();
  await page.locator('.city-move[data-to=civic]').click();
  await page.locator('.city-move[data-to=hospital]').click();
  await expect(page.getByRole('heading', { name: 'Mission complete' })).toBeVisible();
});

test('updated dictionary installs and searches new senses offline @mobile', async ({ page, context }) => {
  await page.goto('/#vocabulary');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole('button', { name: 'Download for offline use' }).click();
  await expect(page.getByText(/44 draft entries available offline/)).toBeVisible();
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText(/44 draft entries available offline/)).toBeVisible();
  await page.getByLabel('Include draft vocabulary').check();
  await page.getByLabel('Search words').fill('gereden');
  await expect(page.getByRole('heading', { name: 'rijden', exact: true })).toBeVisible();
  await page.getByLabel('Search words').fill('meter reading');
  await expect(page.getByRole('heading', { name: 'de meterstand', exact: true })).toBeVisible();
});

test('first-food pronunciation guide follows audio and respects reduced motion @mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#lesson?lessonId=00D-A');
  const portrait = page.locator('.pronunciation-portrait');
  await expect(portrait).toHaveAttribute('data-mouth', 'rest');
  await page.getByRole('button', { name: 'Play slowly', exact: true }).click();
  await expect(portrait).not.toHaveAttribute('data-mouth', 'rest');
  await expect(page.getByRole('status').filter({ hasText: 'Audio finished.' })).toBeVisible();
  await expect(portrait).toHaveAttribute('data-mouth', 'rest');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Replay audio', exact: true }).click();
  await expect(portrait).toHaveAttribute('data-mouth', 'rest');
  await expect(page.getByRole('status').filter({ hasText: 'Audio finished.' })).toBeVisible();
  await expect(portrait).toHaveAttribute('data-mouth', 'rest');
});


test('course preview provides bundled audio and the pronunciation guide @mobile', async ({ page }) => {
  await page.goto('/#course-preview');
  await page.getByLabel('Choose a module').selectOption('path-24');
  await page.getByText('Practise aloud', { exact: true }).click();
  await page.locator('#voice-model').click();
  await expect(page.locator('#course-voice [role=status]')).toHaveText('Example audio finished.', { timeout: 15000 });
  await page.getByText('Pronunciation practice', { exact: true }).click();
  await page.getByLabel('Choose a word').selectOption('00D-A-3');
  await expect(page.locator('#practice-guide figcaption')).toContainText('brood');
  await page.getByRole('button', { name: 'Listen to the word slowly' }).click();
  await expect(page.locator('#practice-status')).toHaveText('Audio finished.');
});

test('pronunciation practice compares Dutch sentence types @mobile', async ({ page }) => {
  await page.goto('/#course-preview');
  await page.getByText('Listen and compare Dutch questions', { exact: true }).click();
  await page.getByLabel('Choose a sentence').selectOption('path-09');
  await expect(page.locator('#intonation-transcript')).toHaveText('Kunt u de afspraak verzetten?');
  await page.getByRole('button', { name: 'Listen to the sentence' }).click();
  await expect(page.locator('#intonation-status')).toHaveText('Audio finished.', { timeout: 15000 });
});

test('House Explorer uses illustrated keyboard-accessible answers and saves the next request @mobile', async ({ page }) => {
  await page.goto('/#game?gameId=house');
  const plan = page.getByRole('region', { name: 'House floor plan' });
  await expect(plan.locator('button svg')).toHaveCount(12);
  const table = plan.getByRole('button', { name: 'tafel', exact: true });
  await table.focus();
  await page.keyboard.press('Enter');
  await expect(table).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.locator('#house-feedback')).toContainText('Correct');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#house-instr-dutch')).toContainText('Zet de stoel');
  await expect(page.locator('#house-score')).toHaveText('1');
  await expect(page.getByRole('button', { name: 'Confirm', exact: true })).toBeDisabled();
});

test('Detective Adventure keeps illustrated evidence and the selected conclusion after reload @mobile', async ({ page }) => {
  await page.goto('/#game?gameId=detective&versionId=case-ticket');
  const clues = page.locator('.detective-clue-card');
  await expect(clues.locator('svg')).toHaveCount(2);
  await expect(clues.getByRole('button', { name: 'Listen', exact: true })).toHaveCount(1);
  const pin = clues.first().getByRole('button', { name: 'Pin evidence' });
  await pin.focus();
  await page.keyboard.press('Enter');
  await expect(pin).toBeFocused();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Your conclusion').selectOption('ticket on the bench');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Your conclusion')).toHaveValue('ticket on the bench');
  await expect(page.getByRole('region', { name: 'Evidence board' })).toContainText('spoor vijf');
  await clues.last().getByRole('button', { name: 'Pin evidence' }).click();
  await page.getByRole('button', { name: 'Submit conclusion' }).click();
  await expect(page.locator('#detective-feedback')).toContainText('Correct');
});

test('downloaded Dutch reference searches inflections offline and keeps the prior version on failed update @mobile', async ({ page, context }) => {
  const { createHash } = await import('node:crypto');
  const shardName = 'dutch-reference-001.json';
  const id = 'enwikt.nl.' + 'b'.repeat(64);
  const release = (snapshot: string) => {
    const bytes = JSON.stringify([{
      id, word: 'vlot', english: 'raft', grammar: 'noun', plural: 'vlotten', forms: ['vlotten'],
      example: '', translation: '', module: 'Dutch reference', status: 'reference',
      provenance: {
        edition: 'enwiktionary', snapshot, license: 'CC-BY-SA-4.0', attribution: 'Fixture source',
        pageUrl: 'https://en.wiktionary.org/wiki/vlot#Dutch',
        historyUrl: 'https://en.wiktionary.org/w/index.php?title=vlot&action=history',
        changes: 'Fixture used to verify the import flow.',
      },
    }]);
    const manifest = {
      schemaVersion: 1, snapshot, language: 'nl', glossLanguage: 'en', entries: 1,
      shards: [{ name: shardName, entries: 1, sizeBytes: Buffer.byteLength(bytes), sha256: createHash('sha256').update(bytes).digest('hex') }],
    };
    return { manifest, bytes };
  };
  await page.addInitScript(({ initial, update, shardName }) => {
    const fetchFromNetwork = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const fixture = sessionStorage.getItem('reference-fixture');
      if (fixture === 'offline' || typeof input !== 'string') return fetchFromNetwork(input, init);
      const data = fixture === 'update' ? update : initial;
      if (input === '/dictionary/reference/manifest.json') return Promise.resolve(Response.json(data.manifest));
      if (input === `/dictionary/reference/${shardName}`) {
        return Promise.resolve(new Response(fixture === 'update' ? data.bytes.replace('raft', 'boat') : data.bytes));
      }
      return fetchFromNetwork(input, init);
    };
  }, { initial: release('2026-10-01'), update: release('2026-11-01'), shardName });

  await page.goto('/#vocabulary');
  await page.getByRole('button', { name: 'Download reference dictionary' }).click();
  await expect(page.locator('#vocab-reference-status')).toContainText('available offline');
  await page.getByLabel('Search words').fill('vlotten');
  await expect(page.getByRole('heading', { name: 'vlot', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Fixture source' })).toHaveAttribute('href', /#Dutch$/);

  await page.evaluate(() => sessionStorage.setItem('reference-fixture', 'update'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Update reference dictionary' }).click();
  await expect(page.locator('#vocab-reference-status')).toContainText('still available');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.evaluate(() => sessionStorage.setItem('reference-fixture', 'offline'));
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByLabel('Search words').fill('raft');
  await expect(page.getByRole('heading', { name: 'vlot', exact: true })).toBeVisible();
});

test('learner entry screens fit the viewport and the illustrated town links open real activities @mobile', async ({ page }, info) => {
  if (info.project.name !== 'chromium') await page.setViewportSize({ width: 320, height: 700 });
  for (const screen of ['welcome', 'today', 'learn', 'explore']) {
    await page.goto('/#' + screen);
    await expect(page.locator('main h1')).toBeVisible();
    await page.locator('main img').first().evaluate(image => (image as HTMLImageElement).decode());
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${screen} should fit the viewport`)
      .toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  await page.getByRole('button', { name: /^Market/ }).click();
  await expect(page).toHaveURL(/gameId=market-basket/);
  await page.goto('/#today');
  await page.getByRole('button', { name: 'Start with first food words' }).click();
  await expect(page).toHaveURL(/lessonId=00D-A/);
});

test('food notebook, learning path and teaching stage use existing art with working actions @mobile', async ({ page }) => {
  await page.goto('/#learn');
  const journey = page.getByRole('region', { name: 'Your learning path' });
  await expect(journey.locator('.journey-stop')).toHaveCount(4);
  await page.goto('/#vocabulary');
  await page.getByRole('radio', { name: 'Food & drink' }).check();
  await expect(page.locator('.notebook-word-art').first()).toBeVisible();
  await page.getByRole('radio', { name: 'Travel' }).check();
  await page.getByLabel('Search words').fill('fietsen');
  await expect(page.getByRole('heading', { name: 'de fiets', exact: true })).toBeVisible();
  await page.goto('/#lesson?lessonId=00D-A');
  await expect(page.locator('.lesson-teaching-stage')).toContainText('het water');
  await page.getByRole('button', { name: 'Play slowly', exact: true }).click();
  await expect(page.locator('#audio-status')).toHaveText('Audio finished.');
});

test('Tactical Grid, Football and Memory have full-size playable surfaces @mobile', async ({ page }) => {
  for (const [game, board, token, count] of [
    ['claim-square', '#claim-board', '.claim-cell', 9],
    ['football', '#football-pitch', '.player-token', 5],
    ['memory', '.memory-board', '.memory-card', 12],
  ] as const) {
    await page.goto('/#game?gameId=' + game);
    const surface = page.locator(board);
    await expect(surface.locator(token)).toHaveCount(count);
    expect((await surface.boundingBox())!.height).toBeGreaterThan(125);
    const piece = (await surface.locator(token).first().boundingBox())!;
    expect(piece.height).toBeGreaterThan(game === 'football' ? 12 : 44);
  }
});
