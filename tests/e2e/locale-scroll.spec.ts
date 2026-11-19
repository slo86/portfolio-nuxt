import { expect, test } from '@playwright/test';

test('locale switching keeps the current document and never shows the top', async ({
  page,
}, testInfo) => {
  await page.goto('/en?ref=locale');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.evaluate(() =>
    window.scrollTo({ top: 1100, behavior: 'instant' }),
  );
  await expect(page.locator('.site-header')).toHaveClass(/site-header--hidden/);
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(page.locator('.site-header')).not.toHaveClass(
    /site-header--hidden/,
  );
  await page.evaluate(() => {
    const samples: number[] = [];
    Object.assign(window, { localeScrollSamples: samples });
    const sample = () => {
      samples.push(window.scrollY);
      if (samples.length < 60) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });

  const documentRequests: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) documentRequests.push(request.url());
  });
  await page.route('**/scripts/portfolio-bootstrap.js', (route) =>
    route.abort(),
  );
  try {
    await page
      .locator('.header-language-switcher')
      .getByRole('link', { name: 'RU' })
      .click({ noWaitAfter: true });
    await page.waitForURL('/?ref=locale*', { waitUntil: 'commit' });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900);
    await expect(page.locator('body')).toHaveCSS('visibility', 'visible');
    await expect(page).toHaveURL('/?ref=locale#work');
    await testInfo.attach('locale-switched-without-document-reload', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
    await expect
      .poll(() =>
        page.evaluate(() => {
          return (
            (window as Window & { localeScrollSamples?: number[] })
              .localeScrollSamples?.length ?? 0
          );
        }),
      )
      .toBeGreaterThan(10);
    const samples = await page.evaluate(() => {
      return (
        (window as Window & { localeScrollSamples?: number[] })
          .localeScrollSamples ?? []
      );
    });
    expect(samples.every((y) => y === 900)).toBe(true);
    expect(documentRequests).toEqual([]);
  } finally {
    await page.unrouteAll({ behavior: 'wait' });
  }
});

for (const source of ['header', 'footer', 'mobile-menu'] as const) {
  test(`locale switching preserves position from ${source} when standalone scripts fail`, async ({
    page,
  }) => {
    if (source === 'mobile-menu')
      await page.setViewportSize({ width: 390, height: 844 });
    await page.route('**/scripts/*.js', (route) => route.abort());
    await page.goto('/en?ref=locale');
    for (const language of ['RU', 'EN']) {
      const switcher = page.locator(
        source === 'mobile-menu'
          ? '.mobile-language-switcher'
          : `.${source}-language-switcher`,
      );
      if (source === 'footer') {
        await switcher.scrollIntoViewIfNeeded();
        await expect(page).toHaveURL(/#contact$/);
      } else {
        await page.evaluate(() =>
          window.scrollTo({ top: 1100, behavior: 'instant' }),
        );
        await expect(page.locator('.site-header')).toHaveClass(
          /site-header--hidden/,
        );
        await page.evaluate(() =>
          window.scrollTo({ top: 900, behavior: 'instant' }),
        );
        await expect(page.locator('.site-header')).not.toHaveClass(
          /site-header--hidden/,
        );
        if (source === 'mobile-menu')
          await page.locator('.mobile-menu-toggle').click();
      }
      const before = await page.evaluate(() => ({
        y: scrollY,
        bottom: document.documentElement.scrollHeight - innerHeight - scrollY,
        hash: location.hash,
      }));
      await switcher.getByRole('link', { name: language, exact: true }).click();
      await expect(page).toHaveURL(
        `${language === 'RU' ? '/' : '/en'}?ref=locale${before.hash}`,
      );
      await expect
        .poll(() =>
          page.evaluate(
            (footer) =>
              footer
                ? document.documentElement.scrollHeight - innerHeight - scrollY
                : scrollY,
            source === 'footer',
          ),
        )
        .toBe(source === 'footer' ? before.bottom : before.y);
      await expect(page.locator('body')).toHaveCSS('visibility', 'visible');
    }
  });
}
