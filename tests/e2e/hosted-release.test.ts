import { expect, test } from '@playwright/test';
import { checkFirstFoodFlow } from './first-food-flow';

test('hosted release serves the expected revision and learner routes @mobile', async ({ page }) => {
  const response = (await page.goto('/version.json'))!;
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

test('hosted guest can use the reported problem controls online @mobile', async ({ page }) => {
  await page.goto('/#onboarding');
  await page.locator('#onboard-skip').click();
  await page.getByRole('button', { name: 'Start with first food words' }).click();
  const waterAudio = page.waitForResponse(response =>
    new URL(response.url()).pathname === '/assets/lessons/00d/water.mp3' && response.ok());
  await page.getByRole('button', { name: 'Play audio', exact: true }).click();
  await waterAudio;
  await expect(page).toHaveURL(/lessonId=00D-A/);
  await page.locator('#btn-next-audio').click();
  const clip = page.locator('#milk-word-video');
  await expect(clip.locator('track')).toHaveAttribute('srclang', 'nl');
  await clip.evaluate((video: HTMLVideoElement) => {
    video.muted = true;
    void video.play().catch(() => {});
  });
  await expect.poll(() => clip.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0);

  await page.goto('/#game?gameId=service-desk&convId=conv-hospital');
  await expect(page.locator('#sd-submit')).toBeVisible();
  await page.goto('/#game?gameId=railway');
  await page.getByRole('button', { name: 'Roll the die' }).click();
  await expect(page.locator('#rail-die')).toBeVisible();

  await page.goto('/#game?gameId=market-basket&versionId=scenario-market-substitute');
  await page.getByRole('button', { name: 'Add brood', exact: true }).click();
  const pears = page.getByRole('button', { name: 'Add peer', exact: true });
  await pears.click();
  await pears.click();
  await page.getByRole('button', { name: 'Confirm order' }).click();
  await expect(page.locator('#market-result')).toHaveText('Order complete.');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#market-result')).toHaveText('Order complete.');
  await page.goto('/#lesson?lessonId=00D-A');
  await expect(clip).toBeVisible();
  await expect(page.locator('#onboard-skip')).toHaveCount(0);
});

test('hosted 00D completes online and retrieves a changed prompt the next day @mobile', async ({ page, context, browserName }) => {
  await checkFirstFoodFlow({ page, context, browserName }, { offline: false });
});
