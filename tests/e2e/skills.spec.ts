import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the Skills section shows copy and the illustration', async ({ page }) => {
  await page.goto('/en');
  const section = page.locator('#skills');

  await expect(section.getByRole('heading', { level: 2 })).toHaveText(
    'More than code.',
  );
  await expect(
    section.getByRole('img', {
      name: /\S/,
    }),
  ).toBeVisible();
  await expect(
    section.getByRole('link', { name: 'LET’S TALK' }),
  ).toHaveAttribute('href', '#contact');
});

test('the Skills section fits narrow and wide viewports', async ({ page }) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en');
    const fitsViewport = await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    );
    expect(fitsViewport).toBe(true);
  }
});

test('the Skills section passes automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/en');
  const result = await new AxeBuilder({ page })
    .include('#skills')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});

test('the Skills showcase is available without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto('/en');
    const section = page.locator('#skills');
    await expect(
      section.getByRole('heading', { name: 'More than code.' }),
    ).toBeVisible();
    await expect(
      section.getByRole('img', {
        name: /\S/,
      }),
    ).toBeVisible();
    await section.getByRole('link', { name: 'LET’S TALK' }).click();
    await expect(page).toHaveURL(/#contact$/);
  } finally {
    await context.close();
  }
});
