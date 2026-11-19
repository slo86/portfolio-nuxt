import { expect, test } from '@playwright/test';

test.describe('prerendered header theme', () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of ['', '/en']) {
    for (const path of ['/', '/projects/vision-vpn']) {
      const url = path === '/' ? locale || '/' : `${locale}${path}`;

      test(`keeps the dark page styling without JavaScript on ${url}`, async ({
        page,
      }) => {
        await page.goto(url);
        const header = page.locator('.site-header');
        await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(header).toHaveCSS(
          'color',
          path === '/' ? 'rgb(244, 243, 241)' : 'rgb(244, 244, 241)',
        );
        for (const switcher of [
          '.header-language-switcher',
          '.footer-language-switcher',
        ]) {
          await expect(
            page.locator(switcher).getByRole('link', { name: 'EN' }),
          ).toHaveAttribute('href', path === '/' ? '/en' : `/en${path}`);
          await expect(
            page.locator(switcher).getByRole('link', { name: 'RU' }),
          ).toHaveAttribute('href', path);
        }
      });
    }
  }
});

for (const locale of ['', '/en']) {
  for (const width of [1280, 390]) {
    test(`project contact navigation keeps the header hidden on ${locale || '/'} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${locale}/projects/shopify-theme`);
      await page.evaluate(() =>
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'instant',
        }),
      );
      const link = page.locator('.case-contact-button');
      await link.scrollIntoViewIfNeeded();
      await expect(link).toHaveCSS('opacity', '1');
      await link.click();
      await expect(page).toHaveURL(`${locale || '/'}#contact`);
      await expect(page.locator('.home-page #contact')).toBeInViewport();
      const contactY = await page.evaluate(() => window.scrollY);
      const contactTop = await page
        .locator('.home-page #contact')
        .evaluate((element) =>
          Math.min(
            element.getBoundingClientRect().top + scrollY,
            document.documentElement.scrollHeight - innerHeight,
          ),
        );
      expect(Math.abs(contactTop - contactY)).toBeLessThanOrEqual(1);

      // A route can briefly initialize hidden and then mistake its new
      // scroll offset for upward input. Check the frames after navigation too.
      const header = page.locator('.site-header');
      const frames = await header.evaluate(
        (element) =>
          new Promise<number[]>((resolve) => {
            const bottoms: number[] = [];
            const sample = () => {
              bottoms.push(element.getBoundingClientRect().bottom);
              if (bottoms.length < 12) requestAnimationFrame(sample);
              else resolve(bottoms);
            };
            requestAnimationFrame(sample);
          }),
      );
      expect(frames.every((bottom) => bottom <= 0)).toBe(true);

      // Real upward scrolling must still reveal the header after arrival.
      await page.evaluate(() =>
        window.scrollBy({ top: -100, behavior: 'instant' }),
      );
      await expect(header).not.toHaveClass(/site-header--hidden/);
      await expect
        .poll(() =>
          header.evaluate((element) => element.getBoundingClientRect().top),
        )
        .toBe(0);
    });
  }
}

test('clicking navigation hides the header while scrolling to the section', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.locator('.main-nav a[href="/en#contact"]').click();

  const hiddenBeforeArrival = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const header = document.querySelector<HTMLElement>('.site-header')!;
        const link = header.querySelector('a[href="/en#contact"]')!;
        const sample = () => {
          // Pointer focus stays on the link until smooth scrolling finishes.
          // It must not keep the header visible throughout that animation.
          if (document.activeElement !== link) resolve(false);
          else if (header.getBoundingClientRect().bottom <= 0) resolve(true);
          else requestAnimationFrame(sample);
        };
        sample();
      }),
  );
  expect(hiddenBeforeArrival).toBe(true);
  await expect(page.locator('#contact')).toBeFocused();
});

test('the header hides on scroll down and returns with blur on scroll up', async ({
  page,
}) => {
  await page.goto('/en');
  const header = page.locator('.site-header');
  const headerHeight = await header.evaluate(
    (element) => element.getBoundingClientRect().height,
  );

  await page.evaluate(
    (offset) => window.scrollTo({ top: offset, behavior: 'instant' }),
    headerHeight / 2,
  );
  await expect(header).not.toHaveClass(/site-header--hidden/);
  await expect(header).not.toHaveClass(/site-header--scrolled/);
  await expect(header).toHaveCSS('backdrop-filter', 'none');
  await expect
    .poll(() =>
      header.evaluate((element) => {
        const transform = getComputedStyle(element).transform;
        const translateY = Number.parseFloat(transform.split(',')[5] ?? '0');
        return Math.round(Math.abs(translateY));
      }),
    )
    .toBe(Math.round(headerHeight / 2));

  await page.evaluate(
    (offset) => window.scrollTo({ top: offset, behavior: 'instant' }),
    headerHeight,
  );
  await expect(header).toHaveClass(/site-header--hidden/);

  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.scrollTo({ top: 1600, behavior: 'instant' });
        window.requestAnimationFrame(() =>
          window.requestAnimationFrame(() => resolve()),
        );
      }),
  );
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(header).not.toHaveClass(/site-header--hidden/);
  await expect(header).toHaveClass(/site-header--scrolled/);
  await expect(header).toHaveCSS('background-color', 'rgba(8, 9, 11, 0.84)');
  await expect
    .poll(() =>
      header.evaluate(
        (element) => getComputedStyle(element).backdropFilter !== 'none',
      ),
    )
    .toBe(true);
});

test('the header initializes after scrolling before hydration', async ({
  page,
}) => {
  let releaseScripts = () => {};
  const scriptsBlocked = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });

  await page.route(/\/_nuxt\/.*\.js$/, async (route) => {
    await scriptsBlocked;
    await route.continue();
  });

  await page.goto('/en', { waitUntil: 'commit' });
  const header = page.locator('.site-header');
  await header.waitFor({ state: 'attached' });
  const headerHeight = await header.evaluate(
    (element) => element.getBoundingClientRect().height,
  );

  await page.evaluate(
    (offset) => window.scrollTo({ top: offset, behavior: 'instant' }),
    headerHeight * 2,
  );
  await expect(header).toHaveClass(/site-header--hidden/);
  releaseScripts();
  await page.waitForLoadState('load');

  await expect(header).toHaveClass(/site-header--hidden/);
});

test('the header collapses before tablet navigation overflows', async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/en');

  const menuButton = page.locator('.mobile-menu-toggle');
  const desktopNavigation = page.locator('.main-nav');
  const desktopCta = page.locator('.site-header .header-cta');

  await expect(menuButton).toBeVisible();
  await expect(desktopNavigation).toBeHidden();
  await expect(desktopCta).toBeHidden();

  const initialMenuWash = await menuButton.evaluate(
    (element) => getComputedStyle(element, '::before').transform,
  );
  await menuButton.hover();
  await page.waitForTimeout(550);
  await expect
    .poll(() =>
      menuButton.evaluate(
        (element) => getComputedStyle(element, '::before').transform,
      ),
    )
    .toBe(initialMenuWash);

  await menuButton.click();
  await expect(page.locator('.mobile-menu-drawer')).toBeVisible();

  await page.setViewportSize({ width: 1200, height: 900 });

  await expect(page.locator('.mobile-menu-layer')).toBeHidden();
  await expect(menuButton).toBeHidden();
  await expect(desktopNavigation).toBeVisible();
  await expect(desktopCta).toBeVisible();
});

test('button hover animation is disabled for touch pointers', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:3100',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 800, height: 900 },
  });
  const page = await context.newPage();
  await page.goto('/en');

  const button = page.locator('.hero-work-link');
  const initialStyles = await button.evaluate((element) => ({
    color: getComputedStyle(element).color,
    washTransform: getComputedStyle(element, '::before').transform,
  }));

  await button.hover({ force: true });
  await page.waitForTimeout(550);

  await expect
    .poll(() =>
      button.evaluate((element) => ({
        color: getComputedStyle(element).color,
        washTransform: getComputedStyle(element, '::before').transform,
      })),
    )
    .toEqual(initialStyles);

  await context.close();
});

test('the mobile menu opens as a drawer and restores the page on close', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  const lockedScrollY = await page.evaluate(() => window.scrollY);
  const contentWidth = await page
    .locator('.hero-inner')
    .evaluate((element) => element.getBoundingClientRect().width);
  const heroTypography = await page.evaluate(() => ({
    descriptionFontSize: getComputedStyle(
      document.querySelector<HTMLElement>('.hero-description')!,
    ).fontSize,
    titleFontSize: getComputedStyle(
      document.querySelector<HTMLElement>('.hero h1')!,
    ).fontSize,
  }));

  const menuButton = page.getByRole('button', { name: 'Open menu' });
  const header = page.locator('.site-header');
  const menuLayer = page.locator('.mobile-menu-layer');
  const menuBackdrop = page.locator('.mobile-menu-backdrop');

  await expect(header).toHaveCSS('will-change', 'transform');
  await expect(menuLayer).toHaveCSS('opacity', '1');
  await expect(menuBackdrop).toHaveCSS('backdrop-filter', 'none');
  await menuButton.click();
  await expect(menuBackdrop).toHaveCSS('backdrop-filter', 'none');

  const drawer = page.getByRole('dialog', { name: 'Menu' });
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole('navigation', { name: 'Mobile navigation' }),
  ).toBeVisible();
  await expect(drawer.getByRole('link', { name: "Let's talk" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.body.dataset.scrollLocked))
    .toBe('true');
  await expect
    .poll(() => page.evaluate(() => document.body.style.overflow))
    .toBe('');
  await expect
    .poll(() => page.evaluate(() => document.body.style.position))
    .toBe('fixed');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.minHeight))
    .not.toBe('');
  await expect
    .poll(() =>
      page
        .locator('.hero-inner')
        .evaluate((element) => element.getBoundingClientRect().width),
    )
    .toBe(contentWidth);
  await expect
    .poll(() =>
      page.evaluate(() => ({
        descriptionFontSize: getComputedStyle(
          document.querySelector<HTMLElement>('.hero-description')!,
        ).fontSize,
        titleFontSize: getComputedStyle(
          document.querySelector<HTMLElement>('.hero h1')!,
        ).fontSize,
      })),
    )
    .toEqual(heroTypography);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .elementFromPoint(12, window.innerHeight / 2)
            ?.closest('.mobile-menu-layer') !== null,
      ),
    )
    .toBe(true);

  await page.mouse.wheel(0, 500);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(lockedScrollY);

  await drawer.getByRole('button', { name: 'Close menu' }).click();

  await expect(menuBackdrop).toHaveCSS('backdrop-filter', 'none', {
    timeout: 250,
  });
  await expect(drawer).toBeHidden();
  await expect(menuButton).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => document.body.dataset.scrollLocked))
    .toBeUndefined();
  await expect
    .poll(() => page.evaluate(() => document.body.style.position))
    .toBe('');
});
