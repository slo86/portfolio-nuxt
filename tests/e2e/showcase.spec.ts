import { expect, test } from '@playwright/test';

for (const device of [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true },
]) {
  test.describe(`${device.name} showcase snapping`, () => {
    test.use({ viewport: device.viewport, hasTouch: device.hasTouch });

    test('short swipes snap to the adjacent slide in both directions', async ({
      page,
    }) => {
      await page.goto('/en/projects/shopify-theme');

      const carousel = page.locator('.case-showcase-viewport');
      const slides = carousel.locator('.case-showcase-item');
      const previous = page.getByRole('button', {
        name: 'Previous showcase image',
      });
      const next = page.getByRole('button', { name: 'Next showcase image' });
      await carousel.scrollIntoViewIfNeeded();
      await expect(next).toBeEnabled();
      await expect(previous).toBeDisabled();

      const touchSession = device.hasTouch
        ? await page.context().newCDPSession(page)
        : null;

      const swipe = async (distance: number) => {
        const bounds = await carousel.boundingBox();
        if (!bounds) throw new Error('The showcase carousel has no bounds');

        const startX = bounds.x + bounds.width * 0.5;
        const y = bounds.y + bounds.height * 0.5;

        if (touchSession) {
          await touchSession.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: startX, y }],
          });
          for (let step = 1; step <= 4; step++) {
            await touchSession.send('Input.dispatchTouchEvent', {
              type: 'touchMove',
              touchPoints: [{ x: startX + (distance * step) / 4, y }],
            });
          }
          await touchSession.send('Input.dispatchTouchEvent', {
            type: 'touchEnd',
            touchPoints: [],
          });
        } else {
          await page.mouse.move(startX, y);
          await page.mouse.down();
          await page.mouse.move(startX + distance, y, { steps: 4 });
          await page.mouse.up();
        }
      };

      const expectSlideAligned = async (index: number) => {
        await expect
          .poll(() =>
            slides.nth(index).evaluate((slide) => {
              const viewport = slide.closest('.case-showcase-viewport');
              if (!viewport) throw new Error('The slide has no viewport');

              return Math.abs(
                slide.getBoundingClientRect().left -
                  viewport.getBoundingClientRect().left,
              );
            }),
          )
          .toBeLessThan(1);
      };

      await swipe(-60);
      await expectSlideAligned(1);
      await expect(previous).toBeEnabled();
      await expect(next).toBeEnabled();
      await expect(page.getByRole('dialog')).toBeHidden();

      await swipe(60);
      await expectSlideAligned(0);
      await expect(previous).toBeDisabled();
      await expect(page.getByRole('dialog')).toBeHidden();
      await touchSession?.detach();

      await next.click();
      await expectSlideAligned(1);
      await previous.click();
      await expectSlideAligned(0);

      await page.keyboard.press('ArrowRight');
      await expectSlideAligned(1);
      await page.keyboard.press('ArrowLeft');
      await expectSlideAligned(0);
    });

    test('preview keeps the carousel still and navigation reaches the end after resize', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/en/projects/shopify-theme');
      const carousel = page.locator('.case-showcase-viewport');
      const container = carousel.locator('.case-showcase-container');
      const slides = carousel.locator('.case-showcase-item');
      const next = page.getByRole('button', { name: 'Next showcase image' });
      await carousel.scrollIntoViewIfNeeded();
      await expect(next).toBeEnabled();
      await next.click();
      const preview = slides.nth(1).getByRole('button');
      await preview.click();
      const dialog = page.getByRole('dialog', { name: 'Lightbox' });
      await expect(dialog).toBeVisible();
      await expect(
        dialog.locator('.lightbox-frame:not([class*="leave-"]) img'),
      ).toHaveAttribute('alt', /Tiles pet-accessory storefront with hero/);
      const transform = await container.evaluate(
        (element) => getComputedStyle(element).transform,
      );
      await page.keyboard.press('ArrowRight');
      await expect(
        dialog.locator('.lightbox-frame:not([class*="leave-"]) img'),
      ).toHaveAttribute('alt', /cart drawer/);
      await expect(container).toHaveCSS('transform', transform);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(preview).toBeFocused();

      await page.setViewportSize(
        device.hasTouch
          ? { width: 1440, height: 900 }
          : { width: 390, height: 844 },
      );
      await carousel.scrollIntoViewIfNeeded();
      for (let index = 0; index < (await slides.count()); index++) {
        if (await next.isDisabled()) break;
        await next.click();
      }
      await expect(next).toBeDisabled();
      await expect(
        page.getByRole('button', { name: 'Previous showcase image' }),
      ).toBeEnabled();
      await expect
        .poll(() =>
          slides.last().evaluate((slide) => {
            const viewport = slide.closest('.case-showcase-viewport')!;
            return Math.abs(
              slide.getBoundingClientRect().right -
                viewport.getBoundingClientRect().right,
            );
          }),
        )
        .toBeLessThan(1);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('fullscreen images zoom, accept a swipe and restore keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/projects/shopify-theme#showcase');
  const preview = page.locator('.case-showcase-preview').first();
  await preview.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Lightbox' });
  const current = dialog.locator(
    '.lightbox-frame:not([class*="leave-"]) .lightbox-image',
  );
  const original = await current.getAttribute('alt');
  const zoomIn = dialog.getByRole('button', { name: 'Zoom in' });
  const zoomOut = dialog.getByRole('button', { name: 'Zoom out' });
  await expect(zoomOut).toBeDisabled();
  await zoomIn.click();
  await expect(zoomOut).toBeEnabled();
  await expect
    .poll(() =>
      current.evaluate(
        (img) => new DOMMatrix(getComputedStyle(img).transform).a,
      ),
    )
    .toBeGreaterThan(1);
  await page.keyboard.press('-');
  await expect(zoomOut).toBeDisabled();
  await page.mouse.move(280, 415);
  await page.mouse.down();
  await page.mouse.move(150, 413, { steps: 8 });
  await page.mouse.up();
  await expect(current).not.toHaveAttribute('alt', original!);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(preview).toBeFocused();
});
