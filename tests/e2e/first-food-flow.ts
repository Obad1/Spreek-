import { expect, type BrowserContext, type Page } from '@playwright/test';

export async function checkFirstFoodFlow(
  { page, context, browserName }: { page: Page; context: BrowserContext; browserName: string },
  { offline }: { offline: boolean },
): Promise<void> {
  const start = new Date('2026-12-31T09:00:00Z');
  await page.clock.setFixedTime(start);
  await page.goto('/#onboarding');
  if (browserName === 'webkit') {
    // Inject a synthetic microphone after the secure document is available.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: { getUserMedia: async () => {
          const audio = new AudioContext();
          await audio.resume();
          const tone = audio.createOscillator();
          const destination = audio.createMediaStreamDestination();
          tone.connect(destination);
          tone.start();
          const track = destination.stream.getAudioTracks()[0];
          const stop = track.stop.bind(track);
          track.stop = () => { stop(); tone.stop(); void audio.close(); };
          return destination.stream;
        } },
      });
    });
  } else {
    await context.grantPermissions(['microphone']);
  }
  await page.getByRole('button', { name: 'Start walkthrough as guest' }).click();
  await expect(page.getByRole('heading', { name: 'Your first session' })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  if (offline) {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: 'Download first-food media' }).click();
    await expect(page.getByText(/Verified for offline use/)).toBeVisible();
    await page.getByRole('button', { name: 'Back to Today', exact: true }).click();
    await context.setOffline(true);
    await page.getByRole('button', { name: 'First-session walkthrough' }).click();
  }
  await page.getByRole('button', { name: 'Open the first-food lesson' }).click();
  await page.getByText('Learn one idea at a time', { exact: true }).click();
  for (const title of ['A plural', 'A request']) {
    await page.getByText(title, { exact: true }).click();
    const example = page.getByLabel(`${title} in Dutch`);
    await expect(example).toBeVisible();
    await example.evaluate((media: HTMLVideoElement) => { media.muted = true; void media.play().catch(() => {}); });
    await expect.poll(() => example.evaluate((media: HTMLVideoElement) => media.currentTime)).toBeGreaterThan(0);
    await page.getByText(title, { exact: true }).click();
  }
  await page.locator('#btn-next-audio').click();
  const wordClip = page.locator('#milk-word-video');
  await expect(wordClip).toBeVisible();
  await wordClip.evaluate((media: HTMLVideoElement) => { media.muted = true; void media.play().catch(() => {}); });
  await expect.poll(() => wordClip.evaluate((media: HTMLVideoElement) => media.currentTime)).toBeGreaterThan(0);
  await expect(wordClip.locator('track')).toHaveAttribute('srclang', 'nl');
  const video = page.locator('#milk-video');
  await expect(video).toBeVisible();
  await video.evaluate((media: HTMLVideoElement) => { media.muted = true; void media.play().catch(() => {}); });
  await expect.poll(() => video.evaluate((media: HTMLVideoElement) => media.currentTime)).toBeGreaterThan(0);
  await expect(video.locator('track')).toHaveAttribute('srclang', 'nl');
  await page.getByText('Practise aloud', { exact: true }).click();
  await page.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(page.getByText('Recording…', { exact: true })).toBeVisible();
  await expect(page.locator('#milk-voice .recording-time')).toHaveText(/^1 \//);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  const take = page.locator('#milk-voice audio');
  await expect(take).toHaveAttribute('src', /^blob:/);
  await page.getByRole('button', { name: 'Replay recording' }).click();
  await expect.poll(() => take.evaluate((media: HTMLAudioElement) => media.currentTime)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Delete recording' }).click();

  for (let i = 0; i < 3; i++) await page.locator('#btn-next-audio').click();
  for (const answer of ['brood', 'Mag ik wat water?']) {
    await page.locator('#recall-input').fill(answer);
    await page.locator('#btn-recall-confirm').click();
    await page.locator('#btn-recall-next').click();
  }
  await page.locator('#checkpoint-breakfast').fill('melk');
  await page.locator('#checkpoint-bakery').fill('brood');
  await page.locator('#checkpoint-answer').fill('Mag ik wat vis, alstublieft?');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Speaking review is pending.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Back to your first session' }).click();
  await page.getByRole('button', { name: 'Open picture Crossword' }).click();
  await page.getByText('Guide me through this grid').click();
  await page.locator('#crossword-warmup input').fill('melk');
  await page.getByRole('button', { name: 'Check practice spelling' }).click();
  await expect(page.locator('#crossword-warmup [role=status]')).toContainText('Correct');
  await expect(page.getByLabel('Row 3, column 1', { exact: true })).toHaveValue('');
  await page.getByText('Guide me through this grid').click();
  await page.getByText('Use on-screen keyboard', { exact: true }).click();
  const keyboard = page.getByRole('group', { name: 'QWERTY keyboard' });
  await page.getByLabel('Row 1, column 1', { exact: true }).focus();
  await keyboard.getByRole('button', { name: 'Q', exact: true }).click();
  await keyboard.getByRole('button', { name: 'Backspace' }).click();
  for (const letter of 'WATER') await keyboard.getByRole('button', { name: letter, exact: true }).click();
  await expect(page.getByLabel('Row 1, column 1', { exact: true })).toHaveValue('W');
  await page.getByText('Use on-screen keyboard', { exact: true }).click();
  for (const [row, word] of [[3, 'melk'], [5, 'brood'], [7, 'vis']] as const) {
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
  await page.getByRole('button', { name: 'Back to your first session' }).click();
  await expect(page.getByText(/Your next practice is due/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start the milk review' })).toHaveCount(0);

  await page.clock.setFixedTime(new Date(start.getTime() + 25 * 3600_000));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Start the milk review' }).click();
  await page.getByLabel('At a different café, ask for a glass of milk in Dutch.').fill('Een glas melk, graag.');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct. Your next review has been scheduled.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to your first session' }).click();
  await expect(page.getByText('You completed the changed request independently.')).toBeVisible();
}
