import { expect, test, type Page } from '@playwright/test';

type ScrollSample = {
  hash: string;
  y: number;
  skillsOpacity: number;
  contactOpacity: number;
};
type HashTestWindow = Window & {
  __hashChanges?: string[];
  __scrollSamples?: ScrollSample[];
};

async function recordNavigation(page: Page) {
  await page.evaluate(() => {
    const testWindow = window as HashTestWindow;
    testWindow.__hashChanges = [];
    testWindow.__scrollSamples = [];
    for (const method of ['pushState', 'replaceState'] as const) {
      const original = history[method].bind(history);
      history[method] = (...args) => {
        const previous = location.href;
        original(...args);
        if (location.href !== previous) {
          testWindow.__hashChanges?.push(location.hash);
        }
      };
    }
    const skills = document.getElementById('skills-title')!;
    const contact = document.getElementById('contact-title')!;
    const sample = () => {
      testWindow.__scrollSamples?.push({
        hash: location.hash,
        y: window.scrollY,
        skillsOpacity: Number(getComputedStyle(skills).opacity),
        contactOpacity: Number(getComputedStyle(contact).opacity),
      });
      if ((testWindow.__scrollSamples?.length ?? 0) < 240) {
        requestAnimationFrame(sample);
      }
    };
    requestAnimationFrame(sample);
  });
}

async function expectSectionStart(page: Page, id: string) {
  await expect
    .poll(() =>
      page.locator(`#${id}`).evaluate((section) => {
        const destination = Math.min(
          section.getBoundingClientRect().top + window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        return Math.abs(window.scrollY - destination);
      }),
    )
    .toBeLessThan(2);
}

for (const mode of ['desktop', 'mobile', 'reduced motion'] as const) {
  test.describe(mode, () => {
    test.use({
      viewport: { width: mode === 'mobile' ? 390 : 1280, height: 844 },
      isMobile: mode === 'mobile',
      hasTouch: mode === 'mobile',
      reducedMotion: mode === 'reduced motion' ? 'reduce' : 'no-preference',
    });

    test('anchor navigation keeps one hash, preserves reveal, and resumes scrollspy', async ({
      page,
    }) => {
      await page.goto('/en');
      if (mode === 'desktop') {
        await expect(page.locator('html')).toHaveClass(/\blenis\b/);
      }
      if (mode === 'mobile') {
        await page.locator('.mobile-menu-toggle').click();
        await expect(page.locator('.mobile-menu-layer')).toBeVisible();
      }
      await recordNavigation(page);
      const historyLength = await page.evaluate(() => history.length);
      await page
        .locator(mode === 'mobile' ? '.mobile-menu-cta' : '.header-cta')
        .first()
        .click();
      await expect(page).toHaveURL('/en#contact');
      await expectSectionStart(page, 'contact');
      await expect(page.locator('#contact')).toBeFocused();
      await expect(page.locator('#contact-title')).toHaveCSS('opacity', '1');

      const result = await page.evaluate(() => ({
        changes: (window as HashTestWindow).__hashChanges ?? [],
        samples: (window as HashTestWindow).__scrollSamples ?? [],
        historyLength: history.length,
      }));
      expect(result.changes).toEqual(['#contact']);
      expect(result.historyLength).toBe(historyLength + 1);
      const firstTarget = result.samples.findIndex(
        (sample) => sample.hash === '#contact',
      );
      expect(firstTarget).toBeGreaterThanOrEqual(0);
      expect(
        result.samples
          .slice(firstTarget)
          .every(({ hash }) => hash === '#contact'),
      ).toBe(true);
      if (mode !== 'reduced motion') {
        const moving = result.samples.filter(
          (sample, index) =>
            index > 0 && sample.y > result.samples[index - 1].y,
        );
        expect(moving.length).toBeGreaterThan(2);
        // Reveal must advance while the page is still moving, not wait for
        // anchor navigation to release the hash lock.
        const revealing = moving.filter(
          ({ skillsOpacity, contactOpacity }) =>
            (skillsOpacity > 0 && skillsOpacity < 1) ||
            (contactOpacity > 0 && contactOpacity < 1),
        );
        expect(revealing.length).toBeGreaterThan(1);
        expect(
          revealing.some(
            (sample, index) =>
              index > 0 &&
              (sample.skillsOpacity > revealing[index - 1].skillsOpacity ||
                sample.contactOpacity > revealing[index - 1].contactOpacity),
          ),
        ).toBe(true);
      }

      await page.evaluate(() => {
        document
          .getElementById('skills')!
          .scrollIntoView({ behavior: 'instant' });
      });
      await expect(page).toHaveURL('/en#skills');
      await expect(page.locator('#skills-title')).toHaveCSS('opacity', '1');
      expect(await page.evaluate(() => history.length)).toBe(historyLength + 1);
    });

    if (mode !== 'reduced motion') {
      test('Back during a transition cancels the pending anchor', async ({
        page,
      }) => {
        await page.goto('/en');
        if (mode === 'desktop') {
          await expect(page.locator('html')).toHaveClass(/\blenis\b/);
        } else {
          await page.locator('.mobile-menu-toggle').click();
        }
        const originY = await page.evaluate(() => window.scrollY);
        await page
          .locator(mode === 'mobile' ? '.mobile-menu-cta' : '.header-cta')
          .first()
          .click();
        await expect
          .poll(() => page.evaluate(() => window.scrollY))
          .toBeGreaterThan(100);
        await page.goBack();
        await expect(page).toHaveURL('/en');
        await expect
          .poll(() => page.evaluate(() => window.scrollY))
          .toBe(originY);
        await expect(page.locator('#contact')).not.toBeFocused();

        await page
          .locator('#skills')
          .evaluate((section) =>
            section.scrollIntoView({ behavior: 'instant' }),
          );
        await expect(page).toHaveURL('/en#skills');
      });
    }
  });
}

for (const width of [1280, 390]) {
  test(`Back and Forward restore anchor positions at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/en');
    if (width === 1280)
      await expect(page.locator('html')).toHaveClass(/\blenis\b/);
    await page.locator('.hero-work-link').click();
    await expectSectionStart(page, 'work');
    await expect(page.locator('#work')).toBeFocused();
    const workY = await page.evaluate(() => window.scrollY);

    if (width === 390) {
      // Reveal the header without moving the source viewport.
      await page
        .locator('.mobile-menu-toggle')
        .evaluate((button: HTMLElement) => button.click());
      await page.locator('.mobile-menu-cta').click();
    } else {
      // Activate from the current scroll position without auto-scrolling the header.
      await page
        .locator('.header-cta')
        .first()
        .evaluate((link: HTMLElement) => link.click());
    }
    await expectSectionStart(page, 'contact');
    await expect(page.locator('#contact')).toBeFocused();
    const contactY = await page.evaluate(() => window.scrollY);

    await page.goBack();
    await expect(page).toHaveURL('/en#work');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(workY);
    await page.goForward();
    await expect(page).toHaveURL('/en#contact');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(contactY);
  });
}

test('wheel input interrupts an anchor scroll and releases the hash', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await page.locator('.header-cta').first().click();
  await expect(page).toHaveURL('/en#contact');
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
  await page.mouse.wheel(0, -100);
  await expect(page).not.toHaveURL('/en#contact');
  await expect(page.locator('html')).not.toHaveClass(/\blenis-scrolling\b/);
  await page
    .locator('#skills')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
  await expect(page).toHaveURL('/en#skills');
  await expect(page.locator('#contact')).not.toBeFocused();
});

test('a second anchor click replaces the pending target without stale focus or hash', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await recordNavigation(page);
  await page.locator('.header-cta').first().click();
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(100);
  await page
    .locator('.hero-work-link')
    .evaluate((link: HTMLElement) => link.click());
  await expect(page).toHaveURL('/en#work');
  await expectSectionStart(page, 'work');
  await expect(page.locator('#work')).toBeFocused();
  expect(
    await page.evaluate(() => (window as HashTestWindow).__hashChanges),
  ).toEqual(['#contact', '#work']);
  const historyLength = await page.evaluate(() => history.length);
  await page
    .locator('.hero-work-link')
    .evaluate((link: HTMLElement) => link.click());
  await expectSectionStart(page, 'work');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});
