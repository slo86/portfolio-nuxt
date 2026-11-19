import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the Contact section presents the closing call to action', async ({
  page,
}) => {
  await page.goto('/en');
  const section = page.locator('#contact');

  await expect(section.getByText('Contact', { exact: true })).toBeVisible();
  await expect(section.getByRole('heading', { level: 2 })).toHaveAccessibleName(
    "Let's build something great.",
  );
  const contactLinks = section.getByRole('list').getByRole('link');
  await expect(contactLinks).toHaveCount(4);

  for (const label of ['Telegram', 'Email', 'WhatsApp', 'Discord']) {
    await expect(
      section.getByRole('link', { name: new RegExp(label) }),
    ).toBeVisible();
  }

  for (const [label, href] of [
    ['Telegram', 'https://t.me/olegslepov'],
    ['Email', 'mailto:slepov.ol.n@gmail.com'],
    ['WhatsApp', 'https://wa.me/79875349408'],
    ['Discord', 'https://discord.com/app'],
  ]) {
    await expect(
      section.getByRole('link', { name: new RegExp(label) }),
    ).toHaveAttribute('href', href);
  }

  await expect(
    section.getByRole('button', { name: /Copy address:/ }),
  ).toHaveCount(4);
});

test('contact addresses can be copied to the clipboard', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en');

  const copyEmail = page
    .locator('#contact')
    .getByRole('button', { name: /slepov\.ol\.n@gmail\.com$/ });

  await copyEmail.click();

  await expect(copyEmail).toHaveAccessibleName(
    'Address copied: slepov.ol.n@gmail.com',
  );
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('slepov.ol.n@gmail.com');
});

test('a late clipboard failure preserves the result of the latest copy', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.evaluate(() => {
    let attempts = 0;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText() {
          if (++attempts > 1) return Promise.resolve();
          return new Promise<void>((_, reject) => {
            window.addEventListener(
              'reject-first-copy',
              () => reject(new Error('Denied')),
              { once: true },
            );
          });
        },
      },
    });
  });
  const button = page.locator('.contact-copy-button').first();
  await button.click();
  await button.click();
  await expect(button).toHaveAttribute('data-copied', 'true');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('reject-first-copy')),
  );
  await expect(button.getByRole('status')).toHaveText(/Address copied/);
});

test('copy buttons appear on desktop hover and stay visible on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en');

  const firstContactValue = page
    .locator('#contact .contact-link-value')
    .first();
  const copyButton = firstContactValue.getByRole('button');

  await expect(copyButton).toHaveCSS('opacity', '0');
  await firstContactValue.hover();
  await expect(copyButton).toHaveCSS('opacity', '1');

  await page.setViewportSize({ width: 375, height: 900 });
  await expect(copyButton).toHaveCSS('opacity', '1');
});

test('the Contact section fits narrow and wide viewports', async ({ page }) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en');

    const dimensions = await page.locator('#contact').evaluate((section) => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
      section: section.scrollWidth,
    }));

    expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.section).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('the Contact section passes automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/en');
  const result = await new AxeBuilder({ page })
    .include('#contact')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(result.violations).toEqual([]);
});

test('the Contact section remains available without JavaScript', async ({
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
    const section = page.locator('#contact');

    await expect(
      section.getByRole('heading', { name: "Let's build something great." }),
    ).toBeVisible();
    await expect(section.getByRole('list')).toBeVisible();
  } finally {
    await context.close();
  }
});
