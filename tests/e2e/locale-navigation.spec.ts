import { expect, test } from '@playwright/test';
import { siteUrl } from './fixtures/site-url';

for (const path of ['/', '/projects/vision-vpn']) {
  test(`locale changes and browser history keep the document on ${path}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${path}?ref=locale`);
    await expect(page.locator('html')).toHaveClass(/\blenis\b/);
    const documentToken = await page.evaluate(() => {
      const token = crypto.randomUUID();
      Object.assign(window, { localeDocumentToken: token });
      return token;
    });
    const requests: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest()) requests.push(request.url());
    });
    const englishPath = path === '/' ? '/en' : `/en${path}`;
    for (const locale of ['en', 'ru'] as const) {
      await page
        .locator('.header-language-switcher')
        .getByRole('link', { name: locale.toUpperCase(), exact: true })
        .click();
      await expect(page).toHaveURL(
        `${locale === 'en' ? englishPath : path}?ref=locale`,
      );
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${siteUrl}${locale === 'en' ? englishPath : path === '/' ? '' : path}`,
      );
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        'content',
        locale === 'ru' ? 'ru_RU' : 'en_US',
      );
    }
    await page.goBack();
    await expect(page).toHaveURL(`${englishPath}?ref=locale`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goForward();
    await expect(page).toHaveURL(`${path}?ref=locale`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    expect(
      await page.evaluate(
        () =>
          (window as Window & { localeDocumentToken?: string })
            .localeDocumentToken,
      ),
    ).toBe(documentToken);
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('locale links and localized 404 pages work without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto('/en');
    await page
      .locator('.header-language-switcher')
      .getByRole('link', { name: 'RU', exact: true })
      .click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Привет.');
    await page
      .locator('.header-language-switcher')
      .getByRole('link', { name: 'EN', exact: true })
      .click();
    await expect(page).toHaveURL('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    for (const prefix of ['', '/en']) {
      const response = await page.goto(`${prefix}/projects/missing-case`);
      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        prefix ? 'en' : 'ru',
      );
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        prefix
          ? 'This page is still an idea.'
          : 'Эта страница пока только идея.',
      );
    }
  } finally {
    await context.close();
  }
});
