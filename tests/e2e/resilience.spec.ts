import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { caseStudySlugs } from '../../app/content/case-studies/registry';

test('keyboard focus brings the hidden header back into view', async ({
  page,
}) => {
  await page.goto('/en');
  await page.mouse.wheel(0, 700);
  const header = page.locator('.site-header');
  await expect(header).toHaveClass(/site-header--hidden/);
  await header.locator('.wordmark').focus();
  await expect
    .poll(() =>
      header.evaluate((element) =>
        Math.round(element.getBoundingClientRect().top),
      ),
    )
    .toBe(0);
});

test('reduced motion disables smooth wheel scrolling and reacts to preference changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await expect(page.locator('.hero h1')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  await page.locator('.hero-work-link').click();
  await expect(page.locator('#work')).toBeFocused();
});

test('content stays visible when animation APIs and hydration are unavailable', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(Element.prototype, 'animate');
  });
  await page.route('**/_nuxt/**/*.js', (route) => route.abort());
  await page.goto('/en');
  await expect(page.locator('.hero h1')).toHaveCSS('opacity', '1');
  await expect(page.locator('#contact h2')).toHaveCSS('opacity', '1');
  expect(errors).toEqual([]);
});

test('language switching preserves search and fragment when session storage is blocked', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
  });
  await page.goto('/en/projects/vision-vpn?ref=interview');
  // Mutate history after hydration, as a real in-app anchor action would.
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.evaluate(() =>
    history.replaceState(history.state, '', '?ref=interview#overview'),
  );
  await page
    .locator('.header-language-switcher')
    .getByRole('link', { name: 'RU' })
    .click();
  await expect(page).toHaveURL('/projects/vision-vpn?ref=interview#overview');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('mobile menu isolates focus, wraps Tab and restores focus on Escape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  const opener = page.getByRole('button', { name: 'Open menu' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  const close = dialog.getByRole('button', { name: 'Close menu' });
  const last = dialog.getByRole('link', { name: "Let's talk" });
  await expect(close).toBeFocused();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Shift+Tab');
  await expect(last).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect(page.locator('main')).not.toHaveAttribute('inert');
});

test('short mobile screens can scroll to all menu controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/en');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  await dialog.hover();
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => dialog.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  await expect(
    dialog.getByRole('link', { name: "Let's talk" }),
  ).toBeInViewport();
});

for (const [path, errorText] of [
  ['/en', 'Could not copy. Select the address manually.'],
  ['/', 'Не удалось скопировать. Выделите адрес вручную.'],
]) {
  test(`clipboard failure is announced and retryable on ${path}`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('Denied')) },
        configurable: true,
      });
    });
    await page.goto(path);
    const button = page.locator('.contact-copy-button').first();
    await button.click();
    await expect(button.getByRole('status')).toHaveText(errorText);
    await expect(button.getByRole('status')).toBeVisible();
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.resolve();
    });
    await button.click();
    await expect(button).toHaveAttribute('data-copied', 'true');
    await expect(button.getByRole('status')).not.toHaveText(errorText);
  });
}

for (const locale of ['en', 'ru'] as const) {
  const prefix = locale === 'en' ? '/en' : '';
  test(`all ${locale} cases render without runtime errors and retain localized metadata`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const slug of caseStudySlugs) {
      const response = await page.goto(`${prefix}/projects/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        'content',
        locale === 'ru' ? 'ru_RU' : 'en_US',
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`${prefix}/projects/${slug}$`),
      );
      const missingAnchors = await page
        .locator('a[href^="#"]')
        .evaluateAll((links) =>
          links
            .map((link) => link.getAttribute('href')!)
            .filter(
              (href) =>
                href.length > 1 &&
                !document.getElementById(decodeURIComponent(href.slice(1))),
            ),
        );
      expect(missingAnchors).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test(`${locale} missing cases return a non-indexable 404`, async ({
    page,
  }) => {
    const response = await page.goto(`${prefix}/projects/does-not-exist`);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      'content',
      /noindex/,
    );
  });
}

test('social preview is a real PNG and sitemap covers both languages', async ({
  page,
  request,
}) => {
  await page.goto('/en');
  const imageUrl = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content');
  expect(imageUrl).toBeTruthy();
  const image = await request.get(new URL(imageUrl!).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
  const bytes = await image.body();
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml.match(/<loc>/g)).toHaveLength((caseStudySlugs.length + 1) * 2);
  for (const slug of caseStudySlugs) {
    expect(xml).toContain(`/en/projects/${slug}</loc>`);
    expect(xml).toContain(`/projects/${slug}</loc>`);
  }
  for (const slug of ['relay', 'lumen', 'atlas']) {
    expect(xml).not.toContain(`/projects/${slug}</loc>`);
    expect(xml).not.toContain(`/en/projects/${slug}</loc>`);
  }
  expect(xml).not.toContain('/ru');
});
