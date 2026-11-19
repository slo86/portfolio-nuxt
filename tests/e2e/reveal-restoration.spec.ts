import { expect, test } from '@playwright/test';
import { localeSwitchScrollStorageKey } from '../../app/lib/locales';

for (const { pathname, hydrate } of [
  { pathname: '/en', hydrate: true },
  { pathname: '/', hydrate: true },
  { pathname: '/en', hydrate: false },
  { pathname: '/', hydrate: false },
]) {
  test(`locale restoration still animates the visible Work section on ${pathname} (hydration: ${hydrate})`, async ({
    page,
  }) => {
    await page.addInitScript(
      ({ key, pathname }) => {
        sessionStorage.setItem(
          key,
          JSON.stringify({
            pathname,
            search: '',
            hash: '#work',
            scrollX: 0,
            scrollY: 720,
            scrollBottom: null,
            header: { hidden: false, scrolled: true, offset: 0 },
          }),
        );
        const testWindow = window as Window & {
          __localeRevealFrames?: Array<{ opacity: number; y: number }>;
        };
        testWindow.__localeRevealFrames = [];
        document.addEventListener('DOMContentLoaded', () => {
          const title = document.getElementById('work-title')!;
          const sample = () => {
            if (getComputedStyle(document.body).visibility === 'visible') {
              testWindow.__localeRevealFrames!.push({
                opacity: Number(getComputedStyle(title).opacity),
                y: window.scrollY,
              });
            }
            if (testWindow.__localeRevealFrames!.length < 90) {
              requestAnimationFrame(sample);
            }
          };
          requestAnimationFrame(sample);
        });
      },
      { key: localeSwitchScrollStorageKey, pathname },
    );
    if (!hydrate) {
      await page.route('**/_nuxt/**/*.js', (route) => route.abort());
    }
    await page.goto(pathname);
    await expect(page).toHaveURL(`${pathname}#work`);
    await expect
      .poll(() =>
        page.evaluate(() =>
          (
            window as Window & {
              __localeRevealFrames?: Array<{ opacity: number; y: number }>;
            }
          ).__localeRevealFrames?.some(
            ({ opacity, y }) => y === 720 && opacity > 0 && opacity < 1,
          ),
        ),
      )
      .toBe(true);
    await expect(page.locator('#work-title')).toHaveCSS('opacity', '1');
    expect(await page.evaluate(() => window.scrollY)).toBe(720);
  });
}

for (const width of [390, 834]) {
  test(`reloading /#work keeps visible cards still at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 796 });
    await page.goto('/#work');
    const card = page.locator('.project-card').filter({
      has: page.getByRole('heading', { name: 'Get content', exact: true }),
    });
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveCSS('opacity', '1');
    await expect(page).toHaveURL('/#work');
    const initialY = await page.evaluate(() => window.scrollY);

    // CSS has already revealed the restored viewport when slow JavaScript
    // arrives. Taking over offscreen animations must not hide it again.
    const pending = Promise.withResolvers<void>();
    await page.route('**/scripts/portfolio-bootstrap.js', async (route) => {
      await pending.promise;
      await route.continue();
    });
    await page.route('**/_nuxt/**/*.js', (route) => route.abort());

    try {
      await page.reload({ waitUntil: 'commit' });
      await expect(card).toHaveCSS('opacity', '1');
      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBe(initialY);
      const initialTop = await card.evaluate(
        (element) => element.getBoundingClientRect().top,
      );
      pending.resolve();
      await page.waitForLoadState('domcontentloaded');
      const frames = await card.evaluate(
        (element) =>
          new Promise<Array<{ y: number; top: number; opacity: string }>>(
            (resolve) => {
              const samples: Array<{
                y: number;
                top: number;
                opacity: string;
              }> = [];
              const sample = () => {
                samples.push({
                  y: window.scrollY,
                  top: element.getBoundingClientRect().top,
                  opacity: getComputedStyle(element).opacity,
                });
                if (samples.length < 30) requestAnimationFrame(sample);
                else resolve(samples);
              };
              sample();
            },
          ),
      );
      for (const frame of frames) {
        expect(frame.opacity).toBe('1');
        expect(Math.abs(frame.top - initialTop)).toBeLessThanOrEqual(1);
        expect(Math.abs(frame.y - initialY)).toBeLessThanOrEqual(1);
      }

      await page.locator('#contact h2').scrollIntoViewIfNeeded();
      await expect(page.locator('#contact h2')).toHaveCSS('opacity', '1');
    } finally {
      pending.resolve();
      await page.unrouteAll({ behavior: 'wait' });
    }
  });
}
