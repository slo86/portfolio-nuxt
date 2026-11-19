import { expect, test } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`opening a project keeps the card in place until the project is rendered at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const link = page.locator('.project-vision-vpn .project-title-link');
    await link.scrollIntoViewIfNeeded();
    await expect(page).toHaveURL('/#work');
    const cardY = await page.evaluate(() => window.scrollY);
    expect(cardY).toBeGreaterThan(0);

    // Give a cold article request time to span several painted frames.
    await page.route('**/_nuxt/**/*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.continue();
    });
    for (let visit = 0; visit < 2; visit++) {
      const positions = page.locator('.home-page').evaluate(async (home) => {
        const homePositions = new Set<number>();
        while (home.isConnected) {
          homePositions.add(window.scrollY);
          await new Promise(requestAnimationFrame);
        }
        return { home: [...homePositions], project: window.scrollY };
      });
      await link.click();
      expect(await positions).toEqual({ home: [cardY], project: 0 });
      await expect(page.locator('.project-case-page')).toHaveAttribute(
        'data-project',
        'vision-vpn',
      );

      await page.goBack();
      await expect(link).toBeInViewport();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(cardY);
    }
  });
}

for (const prefix of ['', '/en']) {
  test(`Get content uses its own URL and retired cases are removed in ${prefix || '/'}`, async ({
    page,
    request,
  }) => {
    const path = `${prefix}/projects/get-content`;
    const redirect = await request.get(`${prefix}/projects/relay?ref=legacy`, {
      maxRedirects: 0,
    });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(`${path}?ref=legacy`);

    await page.goto(prefix || '/');
    const link = page
      .locator('.project-title-link')
      .filter({ hasText: 'Get content' });
    await expect(link).toHaveAttribute('href', path);
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Get content',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${path}$`),
    );

    for (const slug of ['lumen', 'atlas']) {
      const response = await request.get(`${prefix}/projects/${slug}`);
      expect(response.status()).toBe(404);
    }
  });
}
