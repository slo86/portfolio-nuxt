import { expect, test } from '@playwright/test';
import { openCoverAutoplay } from './fixtures/cover-autoplay';

test('cover autoplay advances on its configured delay and wraps at the end', async ({
  page,
}) => {
  await openCoverAutoplay(page, { delay: 1000 });
  await page.clock.runFor(900);
  await expect(page.locator('#selected')).toHaveText('0');
  await page.clock.runFor(200);
  await expect(page.locator('#selected')).toHaveText('1');
  await page.clock.runFor(1000);
  await expect(page.locator('#selected')).toHaveText('2');
  await page.clock.runFor(1000);
  await expect(page.locator('#selected')).toHaveText('0');
});

for (const disableOnInteraction of [false, true]) {
  test(`hover resumes but manual navigation follows disableOnInteraction=${disableOnInteraction}`, async ({
    page,
  }) => {
    await openCoverAutoplay(page, { delay: 1000, disableOnInteraction });
    await page.locator('.viewport').hover();
    await page.clock.runFor(3000);
    await expect(page.locator('#selected')).toHaveText('0');
    await page.mouse.move(0, 0);
    await page.clock.runFor(1100);
    await expect(page.locator('#selected')).toHaveText('1');

    await page.getByRole('button', { name: 'Next cover' }).click();
    await expect(page.locator('#selected')).toHaveText('2');
    await page.getByRole('button', { name: 'Outside carousel' }).click();
    await page.clock.runFor(1100);
    await expect(page.locator('#selected')).toHaveText(
      disableOnInteraction ? '2' : '0',
    );
    await page.setViewportSize({ width: 800, height: 700 });
    await page.clock.runFor(1100);
    await expect(page.locator('#selected')).toHaveText(
      disableOnInteraction ? '2' : '1',
    );
  });
}

test('hover can be disabled while keyboard focus still pauses autoplay', async ({
  page,
}) => {
  await openCoverAutoplay(page, { delay: 1000, pauseOnMouseEnter: false });
  await page.locator('.viewport').hover();
  await page.clock.runFor(1100);
  await expect(page.locator('#selected')).toHaveText('1');
  await page.getByRole('button', { name: 'Next cover' }).focus();
  await page.clock.runFor(3000);
  await expect(page.locator('#selected')).toHaveText('1');
  await page.getByRole('button', { name: 'Outside carousel' }).focus();
  await page.clock.runFor(1100);
  await expect(page.locator('#selected')).toHaveText('2');
});

test('a drag permanently stops autoplay when requested', async ({ page }) => {
  await openCoverAutoplay(page, {
    delay: 1000,
    disableOnInteraction: true,
    pauseOnMouseEnter: false,
  });
  const bounds = (await page.locator('.viewport').boundingBox())!;
  await page.mouse.move(bounds.x + 200, bounds.y + 90);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 100, bounds.y + 90, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await page.clock.runFor(500);
  const selected = await page.locator('#selected').textContent();
  await page.clock.runFor(3000);
  await expect(page.locator('#selected')).toHaveText(selected!);
});

test('reduced motion disables autoplay from initialization and on preference changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCoverAutoplay(page, { delay: 1000 });
  await page.clock.runFor(3000);
  await expect(page.locator('#selected')).toHaveText('0');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('body')).toHaveAttribute(
    'data-motion',
    'no-preference',
  );
  await page.clock.runFor(1100);
  await expect(page.locator('#selected')).toHaveText('1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('body')).toHaveAttribute('data-motion', 'reduce');
  await page.clock.runFor(3000);
  await expect(page.locator('#selected')).toHaveText('1');
  await page.getByRole('button', { name: 'Next cover' }).click();
  await page.clock.runFor(3000);
  await expect(page.locator('#selected')).toHaveText('2');
});

test.describe('touch autoplay', () => {
  test.use({ hasTouch: true });
  test('a tap does not leave autoplay stuck in a mouse hover pause', async ({
    page,
  }) => {
    await openCoverAutoplay(page, { delay: 1000 });
    await page.locator('.viewport').tap();
    await page.clock.runFor(1100);
    await expect(page.locator('#selected')).toHaveText('1');
  });
});
