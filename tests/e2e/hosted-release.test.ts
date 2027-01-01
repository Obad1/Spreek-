import { expect, test } from '@playwright/test';

test('hosted release serves the expected revision and learner routes @mobile', async ({ page, request }) => {
  const response = await request.get('/version.json', { headers: { 'Cache-Control': 'no-cache' } });
  expect(response.ok(), 'The hosted version endpoint must respond successfully').toBe(true);
  expect(response.headers()['content-type'], 'The version endpoint must return release metadata').toContain('application/json');
  const version = await response.json();
  expect(version.commit, 'The hosted commit must match the tested release').toBe(process.env.SPREEK_EXPECTED_COMMIT);

  await page.goto('/#welcome');
  await expect(page.getByRole('heading', { name: 'Spreek' })).toBeVisible();
  await expect(page.getByText('Skip to main content', { exact: true })).toHaveCount(0);

  await page.goto('/#settings');
  await expect(page.locator('.settings-screen code')).toHaveText(version.commit.slice(0, 12));
  await page.goto('/#vocabulary');
  await expect(page.getByLabel('Search words')).toBeVisible();
  await page.goto('/#assessment');
  await expect(page.getByRole('button', { name: 'Start Placement' })).toBeVisible();
  await page.goto('/#game?gameId=crossword');
  await expect(page.locator('.first-food-picture')).toHaveCount(4);

  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.first-food-picture')).toHaveCount(4);
  await expect(page.getByText('Skip to main content', { exact: true })).toHaveCount(0);
  await page.goto('/#settings');
  await expect(page.locator('.settings-screen code')).toHaveText(version.commit.slice(0, 12));
});
