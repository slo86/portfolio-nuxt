import { expect, test } from '@playwright/test';

for (const locale of [
  {
    prefix: '/en',
    previous: 'Previous project cover',
    next: 'Next project cover',
  },
  {
    prefix: '',
    previous: 'Предыдущая обложка проекта',
    next: 'Следующая обложка проекта',
  },
]) {
  test(`hero crossfades and keeps its copy and links synchronized (${locale.prefix || 'ru'})`, async ({
    page,
  }) => {
    await page.goto(`${locale.prefix}/projects/shopify-theme`);
    const slides = page.locator('.case-hero-slide');
    const previous = page.getByRole('button', { name: locale.previous });
    const next = page.getByRole('button', { name: locale.next });
    await expect(next).toBeEnabled();
    await expect(previous).toBeDisabled();
    await expect(slides.first()).toHaveCSS('opacity', '1');
    await expect(slides.nth(1)).toHaveCSS('opacity', '0');

    await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('.case-hero')!;
      const slides = Array.from(
        hero.querySelectorAll<HTMLElement>('.case-hero-slide'),
      );
      const start = performance.now();
      const sample = () => {
        if (
          slides.every((slide) => {
            const opacity = Number(getComputedStyle(slide).opacity);
            return opacity > 0 && opacity < 1;
          })
        )
          hero.dataset.crossfadeObserved = 'true';
        if (performance.now() - start < 2500) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await next.click();
    await expect(page.locator('.case-hero')).toHaveAttribute(
      'data-crossfade-observed',
      'true',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bricks');
    await expect(page.locator('.case-links a').first()).toHaveAttribute(
      'href',
      'https://bricks-theme-demo.myshopify.com/',
    );
    await expect(slides.first()).toHaveCSS('opacity', '0');
    await expect(slides.nth(1)).toHaveCSS('opacity', '1');
    await expect(slides.nth(1)).toHaveAttribute('aria-hidden', 'false');
    await expect(next).toBeDisabled();
    await expect(previous).toBeEnabled();

    await previous.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tiles');
    await expect(page.locator('.case-summary a')).toHaveText('Bricks');
    await expect(page.locator('.case-links a').first()).toHaveAttribute(
      'href',
      'https://tiles-theme-demo.myshopify.com/',
    );
    await expect(slides.first()).toHaveCSS('opacity', '1');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bricks');
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tiles');
  });
}

test('hero respects reduced motion and keeps keyboard input isolated', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/projects/shopify-theme');
  const next = page.getByRole('button', { name: 'Next project cover' });
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.locator('.case-hero-slide').nth(1)).toHaveCSS(
    'opacity',
    '1',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS(
    'animation-name',
    'none',
  );
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tiles');

  await page.evaluate(() => {
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Keyboard isolation test');
    document.querySelector('.case-hero-copy')!.append(input);
    input.focus();
  });
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tiles');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.case-hero h1')).toHaveText('Tiles');
});

test('a single cover stays static', async ({ page }) => {
  await page.goto('/en/projects/vision-vpn');
  await expect(page.locator('.case-hero-media img')).toBeVisible();
  await expect(page.locator('.case-hero-viewport')).toHaveCount(0);
  await expect(page.locator('.case-hero-controls')).toHaveCount(0);
});

test.describe('server-rendered carousel content', () => {
  test.use({ javaScriptEnabled: false });
  test('the first cover and showcase remain visible without JavaScript', async ({
    page,
  }) => {
    await page.goto('/en/projects/shopify-theme');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tiles');
    await expect(
      page.locator('.case-hero-slide').first().locator('img'),
    ).toBeVisible();
    await expect(
      page.locator('.case-showcase-item').first().locator('img'),
    ).toBeVisible();
    await expect(page.locator('.case-links a').first()).toHaveAttribute(
      'href',
      'https://tiles-theme-demo.myshopify.com/',
    );
  });
});
