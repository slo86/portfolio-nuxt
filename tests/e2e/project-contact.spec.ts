import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const homepages = [
  { path: '/en', title: 'Your project here', casePath: '/en/projects/lumen' },
  {
    path: '/',
    title: 'Ваш проект может быть здесь',
    casePath: '/projects/lumen',
  },
] as const;

for (const { path, title, casePath } of homepages) {
  test(`${path} shows five projects and a sixth contact card`, async ({
    page,
  }) => {
    await page.goto(path);
    const grid = page.locator('#project-list');
    const card = grid.locator('.project-contact-card');

    await expect(grid.locator('.project-card')).toHaveCount(6);
    await expect(grid.locator('.project-title-link')).toHaveCount(5);
    await expect(grid.locator('.project-card').last()).toHaveClass(
      /project-contact-card/,
    );
    await expect(card.getByRole('heading', { level: 3 })).toHaveText(title);
    await expect(card.locator('.project-category')).toHaveText(/^06\s*\//);
    await expect(card.getByRole('link')).toHaveCount(1);
    await expect(card.getByRole('link')).toHaveAttribute('href', '#contact');
    await expect(grid.locator(`a[href="${casePath}"]`)).toHaveCount(0);

    const response = await page.goto(casePath);
    expect(response?.status()).toBe(404);
  });

  test(`${path} contact card supports keyboard activation and visible focus`, async ({
    page,
  }) => {
    await page.goto(path);
    const card = page.locator('.project-contact-card');
    const link = card.getByRole('link');
    await link.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');

    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await expect(link).toHaveCSS('outline-width', '3px');
    await expect(card.locator('.project-contact-art')).toHaveCSS(
      'filter',
      'grayscale(0)',
    );
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${path}#contact`);
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test(`${path} contact card fits narrow and wide screens`, async ({
    page,
  }, testInfo) => {
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const card = page.locator('.project-contact-card');
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveCSS('opacity', '1');

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      expect(
        await card.evaluate(
          (element) => element.scrollWidth <= element.clientWidth,
        ),
      ).toBe(true);
      await expect(card.getByRole('heading', { name: title })).toBeVisible();

      if (width === 375 || width === 1440) {
        const screenshotPath = testInfo.outputPath(`contact-card-${width}.png`);
        await card.screenshot({ path: screenshotPath });
        await testInfo.attach(`contact-card-${width}`, {
          path: screenshotPath,
          contentType: 'image/png',
        });
      }
    }
  });

  test(`${path} contact card works without JavaScript`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
    });
    try {
      const page = await context.newPage();
      await page.goto(path);
      const card = page.locator('.project-contact-card');
      await expect(card.getByRole('heading', { name: title })).toBeVisible();
      await card.getByRole('link').click();
      await expect(page).toHaveURL(`${path}#contact`);
      await expect(page.locator('#contact')).toBeInViewport();
    } finally {
      await context.close();
    }
  });

  test(`${path} project grid passes automated accessibility checks`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.locator('.project-contact-card').scrollIntoViewIfNeeded();
    const result = await new AxeBuilder({ page })
      .include('#project-list')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
  });
}

for (const target of [
  'title',
  'summary',
  'tag',
  'background',
  'control',
] as const) {
  test(`clicking the contact card ${target} leads to contacts`, async ({
    page,
  }) => {
    await page.goto('/en');
    const card = page.locator('.project-contact-card');

    if (target === 'title') {
      await card.getByRole('heading', { name: 'Your project here' }).click();
    } else if (target === 'summary') {
      await card.locator('p').click();
    } else if (target === 'tag') {
      await card.locator('.project-tags span').first().click();
    } else if (target === 'control') {
      await card.locator('.project-arrow').click();
    } else {
      await card.getByRole('link').click({ position: { x: 12, y: 100 } });
    }

    await expect(page).toHaveURL('/en#contact');
    await expect(page.locator('#contact')).toBeInViewport();
  });
}

test('contact card respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  const card = page.locator('.project-contact-card');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveCSS('opacity', '1');
  const transitionDuration = await card
    .locator('.project-contact-art')
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).transitionDuration),
    );
  expect(transitionDuration).toBeLessThanOrEqual(0.001);
  await card.getByRole('link').click();
  await expect(page).toHaveURL('/en#contact');
  await expect(page.locator('#contact')).toBeInViewport();
});

test('contact illustration gains color on hover and returns to grayscale', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en');
  const card = page.locator('.project-contact-card');
  const artwork = card.locator('.project-contact-art');
  await card.scrollIntoViewIfNeeded();
  await expect(artwork).toHaveCSS('filter', 'grayscale(1)');

  await card.hover();
  await expect(artwork).toHaveCSS('filter', 'grayscale(0)');
  const screenshotPath = testInfo.outputPath('contact-card-hover.png');
  await card.screenshot({ path: screenshotPath });
  await testInfo.attach('contact-card-hover', {
    path: screenshotPath,
    contentType: 'image/png',
  });

  await page.mouse.move(0, 0);
  await expect(artwork).toHaveCSS('filter', 'grayscale(1)');
});
