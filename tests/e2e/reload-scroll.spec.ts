import { expect, test } from '@playwright/test';

type ReloadFrame = { y: number; headerTop: number; headerBottom: number };

for (const { path, width, hidden = true } of [
  { path: '/en', width: 1280 },
  { path: '/', width: 390 },
  { path: '/en', width: 1280, hidden: false },
  { path: '/', width: 390, hidden: false },
  { path: '/en/projects/vision-vpn', width: 1280 },
  { path: '/projects/vision-vpn', width: 390 },
]) {
  test(`reload paints the saved viewport before slow scripts on ${path} at ${width}px (header hidden: ${hidden})`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 796 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${path}?ref=reload`);
    await expect(page.locator('h1')).toHaveCSS('opacity', '1');
    await page.evaluate(() =>
      window.scrollTo({ top: 1900, behavior: 'instant' }),
    );
    await expect(page.locator('.site-header')).toHaveClass(
      /site-header--hidden/,
    );
    if (!hidden) {
      await page.evaluate(() =>
        window.scrollTo({ top: 1700, behavior: 'instant' }),
      );
      await expect(page.locator('.site-header')).not.toHaveClass(
        /site-header--hidden/,
      );
    }
    const initialY = await page.evaluate(() => window.scrollY);
    expect(initialY).toBeGreaterThan(0);

    // Observe from the first rendering opportunity, before DOMContentLoaded
    // or Vue. Checking only the final scroll position misses the top flash.
    await page.addInitScript(() => {
      const testWindow = window as Window & { __reloadFrames?: ReloadFrame[] };
      testWindow.__reloadFrames = [];
      const sample = () => {
        if (
          document.body &&
          document.querySelector('main') &&
          getComputedStyle(document.body).visibility === 'visible'
        ) {
          const header = document
            .querySelector('.site-header')!
            .getBoundingClientRect();
          testWindow.__reloadFrames!.push({
            y: window.scrollY,
            headerTop: header.top,
            headerBottom: header.bottom,
          });
        }
        if (testWindow.__reloadFrames!.length < 15)
          requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });

    const pending = Promise.withResolvers<void>();
    await page.route('**/scripts/portfolio-bootstrap.js', async (route) => {
      await pending.promise;
      await route.continue();
    });
    await page.route('**/_nuxt/**/*.js', async (route) => {
      await pending.promise;
      await route.continue();
    });

    try {
      await page.reload({ waitUntil: 'commit' });
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (window as Window & { __reloadFrames?: ReloadFrame[] })
                .__reloadFrames?.length,
          ),
        )
        .toBe(15);
      const frames = await page.evaluate(
        () =>
          (window as Window & { __reloadFrames?: ReloadFrame[] })
            .__reloadFrames,
      );
      expect(frames).toHaveLength(15);
      for (const frame of frames ?? []) {
        expect(Math.abs(frame.y - initialY)).toBeLessThanOrEqual(1);
        if (hidden) expect(frame.headerBottom).toBeLessThanOrEqual(0);
        else expect(frame.headerTop).toBe(0);
      }
      expect(await page.evaluate(() => document.readyState)).toBe(
        'interactive',
      );
      await testInfo.attach('restored-before-hydration', {
        body: await page.screenshot(),
        contentType: 'image/png',
      });

      // A visitor can scroll while Vue is downloading. Hydration must not
      // replay the now-stale reload position or jump to a scrollspy anchor.
      const nextY = initialY + 250;
      await page.evaluate(
        (top) => window.scrollTo({ top, behavior: 'instant' }),
        nextY,
      );
      pending.resolve();
      await page.waitForLoadState('load');
      if (width > 767)
        await expect(page.locator('html')).toHaveClass(/\blenis\b/);
      // Wait through hydration and its scheduled effects on native-scroll devices too.
      await page.evaluate(
        () => new Promise<void>((resolve) => window.setTimeout(resolve, 500)),
      );
      expect(await page.evaluate(() => window.scrollY)).toBe(nextY);
      expect(errors).toEqual([]);
    } finally {
      pending.resolve();
      await page.unrouteAll({ behavior: 'wait' });
    }
  });
}

test('repeated reloads restore without Vue or the deferred bootstrap', async ({
  page,
}) => {
  await page.route('**/_nuxt/**/*.js', (route) => route.abort());
  await page.route('**/scripts/portfolio-bootstrap.js', (route) =>
    route.abort(),
  );
  await page.goto('/');
  for (const top of [1200, 1800, 0]) {
    await page.evaluate(
      (top) => window.scrollTo({ top, behavior: 'instant' }),
      top,
    );
    await page.reload();
    await expect(page.locator('body')).toHaveCSS('visibility', 'visible');
    expect(await page.evaluate(() => window.scrollY)).toBe(top);
  }
});
