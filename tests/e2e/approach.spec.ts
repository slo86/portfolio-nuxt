import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the Approach section presents the working process and Contact link', async ({
  page,
}) => {
  await page.goto('/en');
  const section = page.locator('#about');

  await expect(section.getByText('Approach', { exact: true })).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toHaveText(
    'From idea to impact.',
  );
  await expect(section.getByRole('listitem')).toHaveCount(4);

  for (const heading of ['Understand', 'Build', 'Improve', 'Collaborate']) {
    await expect(
      section.getByRole('heading', { level: 3, name: heading }),
    ).toBeVisible();
  }

  await expect(
    section.getByRole('link', { name: "Let's talk" }),
  ).toHaveAttribute('href', '#contact');
});

test('the Approach section fits narrow and wide viewports', async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en');

    const dimensions = await page.locator('#about').evaluate((section) => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
      section: section.scrollWidth,
    }));

    expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.section).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('the Approach section passes automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/en');
  const result = await new AxeBuilder({ page })
    .include('#about')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(result.violations).toEqual([]);
});

test('the Approach section remains available without JavaScript', async ({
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
    const section = page.locator('#about');

    await expect(
      section.getByRole('heading', { name: 'From idea to impact.' }),
    ).toBeVisible();
    await expect(section.getByRole('listitem')).toHaveCount(4);
    await section.getByRole('link', { name: "Let's talk" }).click();
    await expect(page).toHaveURL(/#contact$/);
  } finally {
    await context.close();
  }
});
