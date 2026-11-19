import { expect, test } from '@playwright/test';

for (const path of ['/en', '/']) {
  test(`reload does not flash fallback text while fonts load on ${path}`, async ({
    page,
  }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const pending = Promise.withResolvers<void>();
    const fontRequests = new Set<string>();
    await page.route('**/*.woff2', async (route) => {
      fontRequests.add(new URL(route.request().url()).pathname);
      await pending.promise;
      await route.continue();
    });
    // Font loading and the fallback policy must work without Vue.
    await page.route('**/_nuxt/**/*.js', (route) => route.abort());

    try {
      await page.reload({ waitUntil: 'domcontentloaded' });
      const title = page.locator('.hero h1');
      await expect(title).toBeVisible();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const box = (await title.boundingBox())!;
      const session = await page.context().newCDPSession(page);
      const captureTitle = () =>
        session.send('Page.captureScreenshot', {
          format: 'png',
          clip: { ...box, scale: 1 },
        });

      // CDP captures the actual painted pixels without waiting for fonts.ready.
      // A hidden copy supplies the background reference: visible fallback
      // glyphs would make the two images differ.
      const pendingTitle = await captureTitle();
      await title.evaluate((element) => (element.style.visibility = 'hidden'));
      const background = await captureTitle();
      await title.evaluate((element) =>
        element.style.removeProperty('visibility'),
      );
      expect(
        pendingTitle.data === background.data,
        'no fallback glyphs are painted',
      ).toBe(true);
      const subsets = path === '/en' ? ['latin'] : ['cyrillic', 'latin'];
      expect([...fontRequests].sort()).toEqual(
        ['manrope', 'onest'].flatMap((family) =>
          subsets.map((subset) => `/fonts/${family}-${subset}.woff2`),
        ),
      );

      pending.resolve();
      await page.evaluate(() => document.fonts.ready);
      const loadedTitle = await captureTitle();
      expect(
        loadedTitle.data !== background.data,
        'the loaded heading is painted',
      ).toBe(true);
      await testInfo.attach('heading-with-loaded-font', {
        body: Buffer.from(loadedTitle.data, 'base64'),
        contentType: 'image/png',
      });

      // Verify the real font used for the glyphs, rather than just the CSS stack.
      await session.send('DOM.enable');
      await session.send('CSS.enable');
      const { root } = await session.send('DOM.getDocument');
      for (const [selector, family] of [
        ['.hero h1', 'Onest'],
        ['.hero-description', 'Manrope'],
      ]) {
        const { nodeId } = await session.send('DOM.querySelector', {
          nodeId: root.nodeId,
          selector,
        });
        const { fonts } = await session.send('CSS.getPlatformFontsForNode', {
          nodeId,
        });
        expect(fonts.length).toBeGreaterThan(0);
        expect(
          fonts.every(
            (font) => font.isCustomFont && font.familyName.includes(family),
          ),
        ).toBe(true);
      }
    } finally {
      pending.resolve();
      await page.unrouteAll({ behavior: 'wait' });
    }
  });
}

test('text remains readable when font files are unavailable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*.woff2', (route) => route.abort());
  await page.route('**/_nuxt/**/*.js', (route) => route.abort());
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');
  const { nodeId } = await session.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: '.hero h1',
  });
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', {
    nodeId,
  });
  expect(fonts.some((font) => !font.isCustomFont && font.glyphCount > 0)).toBe(
    true,
  );
  await expect(page.locator('.hero h1')).toBeVisible();
});
