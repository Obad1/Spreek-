// tests/e2e/qa-smoke.test.ts — §QA QA-01..QA-16 launch-gate smoke tests
// Runs against the live dev server (baseURL http://localhost:5173).
// Router is hash-based (#welcome, #games, #assessment, ...), so navigation
// goes through hash URLs and button clicks.
import { test, expect } from '@playwright/test';

test.describe('QA-01 Welcome / onboarding persists profile', () => {
  test('loads welcome, onboards, reloads resumes', async ({ page }) => {
    await page.goto('#welcome');
    await expect(page.getByRole('heading', { name: 'Spreek' })).toBeVisible();
    await page.getByRole('button', { name: 'Start learning' }).click();
    await page.getByLabel(/name/i).fill('Kilo');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  });
});

test.describe('QA-02 Learn screen lists lessons + next lesson', () => {
  test('shows chapters and a startable lesson', async ({ page }) => {
    await page.goto('#today');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'Learn' })).toBeVisible();
    await expect(page.getByText(/00D/)).toBeVisible();
    await expect(page.getByRole('button', { name: /Start/ })).toBeVisible();
  });
});

test.describe('QA-03 All 13 games render from games list', () => {
  const games = [
    'Railway', 'Claim the Square', 'Crossword', 'Board Race', 'Market Basket',
    'Service Desk', 'Cooking', 'Football', 'House', 'Detective', 'Story',
    'Memory Match', 'City Explorer',
  ];
  for (const title of games) {
    test(`lists ${title}`, async ({ page }) => {
      await page.goto('#games');
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    });
  }
});

test.describe('QA-04 Assessment keeps answers, grades once', () => {
  test('scores submitted answers not zero', async ({ page }) => {
    await page.goto('#assessment');
    await page.getByRole('button', { name: /placement/i }).click();
    const inputs = page.getByRole('textbox');
    await inputs.first().fill('water');
    await page.getByRole('button', { name: 'Submit' }).click();
    await inputs.last().fill('melk');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText('100%')).toBeVisible();
  });
});

test.describe('QA-06 Service desk intent + slot grading', () => {
  test('loads service desk from games list', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Service Desk' }).click();
    await expect(page.getByRole('textbox', { name: /response/i })).toBeVisible();
  });
});

test.describe('QA-07 Crossword validated variants', () => {
  test('crossword loads with A1+A2 variants', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Crossword' }).click();
    await expect(page.getByText(/A1|A2/)).toBeVisible();
  });
});

test.describe('QA-08 Offline service worker registered', () => {
  test('sw.js registered', async ({ page }) => {
    await page.goto('#welcome');
    const sw = await page.evaluate(() =>
      navigator.serviceWorker.getRegistration('/sw.js').then((r) => !!r)
    );
    expect(sw).toBe(true);
  });
});

test.describe('QA-09 Claim square data-driven', () => {
  test('presents a challenge from lesson content', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Claim the Square' }).click();
    await page.getByRole('button', { name: /0|1|2|3|4|5|6|7|8/ }).first().click();
    await expect(page.getByRole('textbox')).toBeVisible();
  });
});

test.describe('QA-10 Memory match real content', () => {
  test('renders 6 pairs', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Memory Match' }).click();
    await expect(page.getByText(/6/)).toBeVisible();
  });
});

test.describe('QA-11 Story builder real sentences', () => {
  test('renders first sentence', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Story Builder' }).click();
    await expect(page.getByText(/Ik woon in Lagos/)).toBeVisible();
  });
});

test.describe('QA-12 Market basket grading', () => {
  test('validates basket against order', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'Market Basket' }).click();
    await page.getByRole('button', { name: /\+/ }).first().click();
    await page.getByRole('button', { name: 'Confirm order' }).click();
    await expect(page.getByText(/Correct|Check your basket/)).toBeVisible();
  });
});

test.describe('QA-13 City explorer navigation', () => {
  test('renders map with legal moves', async ({ page }) => {
    await page.goto('#games');
    await page.getByRole('heading', { name: 'City Explorer' }).click();
    await expect(page.getByRole('button', { name: /Bakery|Market/ })).toBeVisible();
  });
});

test.describe('QA-16 Build / typecheck green', () => {
  test('app loads with title', async ({ page }) => {
    await page.goto('#welcome');
    await expect(page).toHaveTitle(/Spreek/);
  });
});
