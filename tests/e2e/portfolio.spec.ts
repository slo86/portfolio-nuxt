import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { projects } from '../../app/content/projects';

const shopifyProject = projects.find(
  (project) => project.slug === 'shopify-theme',
)!;

const projectSlugs = [
  'vision-vpn',
  'range-rover-hmi',
  'zoe-admin',
  'shopify-theme',
  'get-content',
] as const;

test('Lenis enhances wheel scrolling after hydration', async ({ page }) => {
  await page.goto('/en');

  const root = page.locator('html');
  await expect(root).toHaveClass(/(?:^|\s)lenis(?:\s|$)/);

  await page.mouse.wheel(0, 600);
  await expect(root).toHaveClass(/lenis-smooth/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
});

test('desktop hash links animate without a native scroll jump', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/(?:^|\s)lenis(?:\s|$)/);

  await page.evaluate(() => {
    const testWindow = window as Window & {
      __portfolioHashClickPrevented?: boolean;
      __portfolioHashScrollPositions?: number[];
    };

    testWindow.__portfolioHashScrollPositions = [window.scrollY];
    window.addEventListener(
      'scroll',
      () => testWindow.__portfolioHashScrollPositions?.push(window.scrollY),
      { passive: true },
    );
    document.addEventListener(
      'click',
      (event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('.hero-work-link')
        ) {
          testWindow.__portfolioHashClickPrevented = event.defaultPrevented;
        }
      },
      { once: true },
    );
  });

  await page.locator('.hero-work-link').click();

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as Window & {
              __portfolioHashClickPrevented?: boolean;
            }
          ).__portfolioHashClickPrevented,
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page
        .locator('#work')
        .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
    )
    .toBeLessThan(1);

  const positions = await page.evaluate(
    () =>
      (
        window as Window & {
          __portfolioHashScrollPositions?: number[];
        }
      ).__portfolioHashScrollPositions ?? [],
  );
  expect(positions.length).toBeGreaterThan(2);
  expect(
    positions.every(
      (position, index) => index === 0 || position >= positions[index - 1] - 1,
    ),
  ).toBe(true);
});

test('mobile uses native scrolling without Lenis and keeps reveal animations', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');

  const root = page.locator('html');
  const heroTitle = page.getByRole('heading', { name: 'Hello.' });
  await expect(root).not.toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        element
          .getAnimations()
          .some(
            (animation) =>
              animation.id === 'reveal-slide-up' ||
              (animation instanceof CSSAnimation &&
                animation.animationName === 'reveal-slide-up'),
          ),
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);

  await page.mouse.wheel(0, 600);
  await expect(root).not.toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await expect
    .poll(() => page.evaluate(() => window.location.hash))
    .toBe('#work');

  const secondaryCover = page.locator('.project-art-secondary');
  await expect(secondaryCover).toHaveCount(1);
  await expect
    .poll(() =>
      secondaryCover.evaluate(
        (image) => (image as HTMLImageElement).currentSrc,
      ),
    )
    .toMatch(/^data:image\/gif/);
});

test('mobile hash links use native smooth scrolling', async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:3100',
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('/en');

  await page.evaluate(() => {
    const testWindow = window as Window & {
      __portfolioScrollBehavior?: ScrollBehavior;
      __portfolioHashScrollPositions?: number[];
    };
    const originalScrollIntoView = Element.prototype.scrollIntoView;

    testWindow.__portfolioHashScrollPositions = [window.scrollY];
    window.addEventListener(
      'scroll',
      () => testWindow.__portfolioHashScrollPositions?.push(window.scrollY),
      { passive: true },
    );
    Element.prototype.scrollIntoView = function scrollIntoView(options) {
      if (typeof options === 'object') {
        testWindow.__portfolioScrollBehavior = options.behavior;
      }
      return originalScrollIntoView.call(this, options);
    };
  });

  await page.locator('.hero-work-link').click();

  await expect(page).toHaveURL(/#work$/);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as Window & {
              __portfolioScrollBehavior?: ScrollBehavior;
            }
          ).__portfolioScrollBehavior,
      ),
    )
    .toBe('smooth');
  await expect
    .poll(() =>
      page
        .locator('#work')
        .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
    )
    .toBeLessThan(1);

  const positions = await page.evaluate(
    () =>
      (
        window as Window & {
          __portfolioHashScrollPositions?: number[];
        }
      ).__portfolioHashScrollPositions ?? [],
  );
  expect(positions.length).toBeGreaterThan(2);
  expect(
    positions.every(
      (position, index) => index === 0 || position >= positions[index - 1] - 1,
    ),
  ).toBe(true);

  await context.close();
});

test('tablet menu hash links close the drawer before smooth scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  await page.locator('.mobile-menu-toggle').click();

  await page.evaluate(() => {
    const testWindow = window as Window & {
      __portfolioMenuHashClickPrevented?: boolean;
    };

    document.addEventListener(
      'click',
      (event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('.mobile-nav a[href$="#work"]')
        ) {
          testWindow.__portfolioMenuHashClickPrevented = event.defaultPrevented;
        }
      },
      { once: true },
    );
  });

  await page.locator('.mobile-nav a[href$="#work"]').click();

  await expect(page.locator('.mobile-menu-layer')).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as Window & {
              __portfolioMenuHashClickPrevented?: boolean;
            }
          ).__portfolioMenuHashClickPrevented,
      ),
    )
    .toBe(true);
  await expect(page).toHaveURL(/#work$/);
  await expect
    .poll(() =>
      page
        .locator('#work')
        .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
    )
    .toBeLessThan(1);
});

test('browser back restores the homepage without smooth root scrolling', async ({
  page,
}) => {
  await page.goto('/en');

  await expect
    .poll(() =>
      page.locator('html').evaluate((element) => {
        return getComputedStyle(element).scrollBehavior;
      }),
    )
    .toBe('auto');

  const projectLink = page.locator(
    '.project-title-link[href="/en/projects/vision-vpn"]',
  );
  await projectLink.scrollIntoViewIfNeeded();
  const homepageScrollY = await page.evaluate(() => window.scrollY);
  expect(homepageScrollY).toBeGreaterThan(0);

  await projectLink.click();
  await expect(page).toHaveURL('/en/projects/vision-vpn');

  await page.goBack();
  await expect(page).toHaveURL(/\/en(?:#work)?$/);
  await expect
    .poll(() =>
      page.evaluate((expectedScrollY) => {
        return Math.abs(window.scrollY - expectedScrollY);
      }, homepageScrollY),
    )
    .toBeLessThan(2);
});

test('the homepage has a clear main landmark and a working skip link', async ({
  page,
}) => {
  await page.goto('/en');

  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: /skip to content/i });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

for (const { label, sectionId } of [
  { label: 'Work', sectionId: 'work' },
  { label: 'About', sectionId: 'skills' },
  { label: 'Contact', sectionId: 'contact' },
]) {
  test(`the ${label} menu link scrolls to the start of its section`, async ({
    page,
  }) => {
    await page.goto('/en');
    await page
      .getByRole('navigation', { name: 'Main navigation', exact: true })
      .getByRole('link', { name: label })
      .click();

    await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
    await expect
      .poll(() =>
        page
          .locator(`#${sectionId}`)
          .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
      )
      .toBeLessThan(1);
  });
}

test('the homepage hash follows the active section while scrolling', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page).toHaveURL('/en');

  await page.locator('#skills').evaluate((section) => {
    section.scrollIntoView({ block: 'start' });
  });
  await expect(page).toHaveURL(/#skills$/);

  await page.locator('#contact').evaluate((section) => {
    section.scrollIntoView({ block: 'start' });
  });
  await expect(page).toHaveURL(/#contact$/);
});

test('project scrolling does not add an automatic hash', async ({ page }) => {
  await page.goto('/en/projects/vision-vpn');
  await expect(page).toHaveURL('/en/projects/vision-vpn');

  await page.locator('#results').evaluate((section) => {
    section.scrollIntoView({ block: 'start' });
  });

  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('');
});

test('a project card opens its case study', async ({ page }) => {
  await page.goto('/en');
  const card = page.locator('.project-card').filter({
    has: page.locator('.project-title-link[href="/en/projects/vision-vpn"]'),
  });

  await expect(card).toHaveJSProperty('tagName', 'ARTICLE');
  expect(
    await card
      .locator('p')
      .first()
      .evaluate((element) => !element.closest('a')),
  ).toBe(true);
  await expect(card.locator('.project-title-link')).toHaveAttribute(
    'href',
    '/en/projects/vision-vpn',
  );
  await expect(card.locator('.project-arrow')).toHaveAttribute(
    'href',
    '/en/projects/vision-vpn',
  );

  const bounds = await card.boundingBox();
  if (!bounds) throw new Error('The project card has no bounding box');
  await card.click({ position: { x: bounds.width / 2, y: bounds.height / 2 } });

  await expect(page).toHaveURL('/en/projects/vision-vpn');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Vision VPN',
  );
  await expect(
    page.getByRole('main').getByRole('heading', { level: 2 }).first(),
  ).toBeVisible();
});

test('a project card reveals its second cover on hover when available', async ({
  page,
}) => {
  await page.goto('/en');

  const shopifyCard = page.locator('.project-card').filter({
    has: page.locator('a[href="/en/projects/shopify-theme"]'),
  });
  const secondaryCover = shopifyCard.locator('.project-art-secondary');
  const hmiCard = page.locator('.project-card').filter({
    has: page.locator('a[href="/en/projects/range-rover-hmi"]'),
  });

  await expect(secondaryCover).toHaveCount(1);
  await expect(hmiCard.locator('.project-art-secondary')).toHaveCount(0);
  await expect(secondaryCover).toHaveCSS('opacity', '0');

  await shopifyCard.hover();
  await expect(secondaryCover).toHaveCSS('opacity', '1');
});

test('a project arrow stays still when a touch device hovers the card', async ({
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

  const card = page.locator('.project-card').first();
  const arrow = card.locator('.project-arrow');
  const initialStyles = await arrow.evaluate((element) => ({
    borderColor: getComputedStyle(element).borderColor,
    color: getComputedStyle(element).color,
    transform: getComputedStyle(element).transform,
    washTransform: getComputedStyle(element, '::before').transform,
  }));

  await card.hover({ force: true });
  await page.waitForTimeout(550);

  await expect
    .poll(() =>
      arrow.evaluate((element) => ({
        borderColor: getComputedStyle(element).borderColor,
        color: getComputedStyle(element).color,
        transform: getComputedStyle(element).transform,
        washTransform: getComputedStyle(element, '::before').transform,
      })),
    )
    .toEqual(initialStyles);

  await context.close();
});

test('a project card keeps its hover state at the bottom edge', async ({
  page,
}) => {
  await page.goto('/en');

  const shopifyCard = page.locator('.project-card').filter({
    has: page.locator('a[href="/en/projects/shopify-theme"]'),
  });
  const secondaryCover = shopifyCard.locator('.project-art-secondary');

  await shopifyCard.scrollIntoViewIfNeeded();
  await expect(shopifyCard).toHaveCSS('opacity', '1');
  const box = await shopifyCard.boundingBox();
  if (!box) throw new Error('The project card has no bounding box');

  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 1);
  await expect(secondaryCover).toHaveCSS('opacity', '1');
});

test('section copy and calls to action reveal as they enter the viewport', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto('/en');

  const heroTitle = page.getByRole('heading', { name: 'Hello.' });
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        element
          .getAnimations()
          .some(
            (animation) =>
              animation.id === 'reveal-slide-up' ||
              (animation instanceof CSSAnimation &&
                animation.animationName === 'reveal-slide-up'),
          ),
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);
  await expect
    .poll(() =>
      page
        .locator('.hero-work-link')
        .evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).opacity),
        ),
    )
    .toBe(1);
  expect(consoleErrors.some((message) => message.includes('hydrated'))).toBe(
    false,
  );

  const skillsTitle = page.getByRole('heading', { name: 'More than code.' });
  await skillsTitle.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      skillsTitle.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);
  await expect
    .poll(() =>
      page
        .locator('.skills-cta')
        .evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).opacity),
        ),
    )
    .toBe(1);
});

test('project copy and calls to action reveal as they enter the viewport', async ({
  page,
}) => {
  await page.goto('/en/projects/vision-vpn');

  const projectTitle = page.getByRole('heading', {
    level: 1,
    name: 'Vision VPN',
  });
  await expect(page.locator('.case-hero-copy')).toHaveCSS(
    'pointer-events',
    'auto',
  );
  await expect(projectTitle).toHaveAttribute('data-reveal', 'true');
  await expect
    .poll(() =>
      projectTitle.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);

  const problemHeading = page.getByRole('heading', { name: 'The problem' });
  await problemHeading.scrollIntoViewIfNeeded();
  await expect(problemHeading).toHaveAttribute('data-reveal', 'true');
  await expect
    .poll(() =>
      problemHeading.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);

  const contactButton = page.getByRole('link', { name: "Let's talk" }).last();
  await contactButton.scrollIntoViewIfNeeded();
  await expect(contactButton).toHaveAttribute('data-reveal', 'true');
  await expect
    .poll(() =>
      contactButton.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);
});

test('the initial viewport reveals when hydration is unavailable', async ({
  page,
}) => {
  await page.route(/\/_nuxt\/.*\.js$/, (route) => route.abort());
  await page.goto('/en');

  const heroTitle = page.getByRole('heading', { name: 'Hello.' });
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        element
          .getAnimations()
          .some((animation) => animation.id === 'reveal-slide-up'),
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      heroTitle.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBe(1);
});

for (const slug of projectSlugs) {
  test(`the ${slug} case supports direct navigation`, async ({ page }) => {
    const response = await page.goto(`/en/projects/${slug}`);

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /\S/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`/en/projects/${slug}$`),
    );
  });
}

test('the shared project layout exposes its core sections and project links', async ({
  page,
}) => {
  await page.goto('/en/projects/shopify-theme');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Tiles' }),
  ).toBeVisible();
  await expect(page.locator('.case-summary')).toHaveText(
    shopifyProject.cover[0].summary,
  );
  await expect(
    page.locator('.case-summary').getByRole('link', { name: 'Bricks' }),
  ).toHaveAttribute(
    'href',
    'https://themes.shopify.com/themes/bricks/presets/tiles#presets',
  );
  await expect(page.locator('.case-hero .case-section-label')).toHaveText(
    'Projects / Shopify Theme',
  );
  await expect(
    page.locator('.case-hero .case-section-label').getByRole('link', {
      name: 'Projects',
    }),
  ).toHaveAttribute('href', '/en#work');
  await expect(
    page.locator('.case-showcase .case-section-label'),
  ).toContainText('Visual showcase');
  const projectLinks = page.getByLabel('Project links');
  await expect(projectLinks).toBeVisible();
  await expect(
    projectLinks.getByRole('link', { name: 'Demo', exact: true }),
  ).toHaveAttribute('href', 'https://tiles-theme-demo.myshopify.com/');
  await expect(
    projectLinks.getByRole('link', { name: 'View on Shopify', exact: true }),
  ).toHaveAttribute(
    'href',
    'https://themes.shopify.com/themes/bricks/presets/tiles',
  );
  await expect(page.locator('#results dt')).toHaveText([
    '200+',
    '2',
    '100%',
    'Published',
  ]);
  await expect(page.locator('#results dd')).toHaveText([
    'Sections and blocks',
    'Theme presets',
    'Responsive',
    'Shopify Theme Store',
  ]);
  await expect(
    page.getByRole('link', { name: /let's talk/i }).last(),
  ).toHaveAttribute('href', '/en#contact');

  await page.locator('#showcase').scrollIntoViewIfNeeded();
  await expect(page).toHaveURL('/en/projects/shopify-theme');
});

test('project carousel controls and showcase slides follow their media layout', async ({
  page,
}) => {
  await page.goto('/en/projects/shopify-theme');

  const hero = await page.locator('.case-hero').boundingBox();
  const nextHeroControl = page.getByRole('button', {
    name: 'Next project cover',
  });
  await expect(nextHeroControl).toBeVisible();
  const nextControl = await nextHeroControl.boundingBox();

  expect(hero).not.toBeNull();
  expect(nextControl).not.toBeNull();
  expect(nextControl!.x + nextControl!.width / 2).toBeLessThan(
    hero!.x + hero!.width * 0.25,
  );
  expect(nextControl!.y + nextControl!.height / 2).toBeGreaterThan(
    hero!.y + hero!.height * 0.75,
  );

  const slideRatios = await page
    .locator('.case-showcase-viewport .case-showcase-item')
    .evaluateAll((slides) =>
      slides.map((slide) => {
        const image = slide.querySelector('img');
        const bounds = slide.getBoundingClientRect();

        if (!(image instanceof HTMLImageElement)) {
          throw new Error('Showcase slide is missing its image');
        }

        return {
          image:
            Number(image.getAttribute('width')) /
            Number(image.getAttribute('height')),
          slide: bounds.width / bounds.height,
        };
      }),
    );

  expect(slideRatios).toHaveLength(8);
  for (const ratio of slideRatios) {
    expect(ratio.slide).toBeCloseTo(ratio.image, 2);
  }
});

test('showcase slides stay clipped to the carousel viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/projects/vision-vpn');

  const carousel = page.locator('.case-showcase-viewport');
  await carousel.scrollIntoViewIfNeeded();

  const contentSpillsIntoRightGutter = await carousel.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const probeX = Math.min(window.innerWidth - 1, Math.ceil(bounds.right) + 1);
    const probeY = bounds.top + bounds.height / 2;
    const hit = document.elementFromPoint(probeX, probeY);

    return hit !== null && element.contains(hit);
  });

  expect(contentSpillsIntoRightGutter).toBe(false);
});

test('showcase images use responsive optimized assets in the carousel and preview', async ({
  page,
}) => {
  await page.goto('/en/projects/vision-vpn');

  const previewButton = page
    .getByRole('button', { name: /open image preview/i })
    .first();
  const showcaseImage = previewButton.locator('img');
  await expect(showcaseImage).toHaveAttribute(
    'sizes',
    '(max-width: 767px) calc(100vw - 32px), 88vw',
  );
  await expect(showcaseImage).toHaveAttribute('srcset', /\/_ipx\/.+ 640w/);
  const widths = await showcaseImage.evaluate((img: HTMLImageElement) =>
    Array.from(img.srcset.matchAll(/ (\d+)w\b/g), (match) => Number(match[1])),
  );
  const largest = Math.max(...widths);
  expect(largest).toBeLessThanOrEqual(
    Number(await showcaseImage.getAttribute('width')),
  );
  await expect(showcaseImage).toHaveAttribute(
    'src',
    new RegExp(`/_ipx/w_${largest}[&/]`),
  );
  await previewButton.scrollIntoViewIfNeeded();
  await expect(previewButton).toHaveCSS('cursor', 'zoom-in');
  await previewButton.focus();
  await page.keyboard.press('Enter');

  const lightbox = page.getByRole('dialog', { name: 'Lightbox' });
  const lightboxImage = lightbox.locator(
    '.lightbox-frame:not([class*="leave-"]) .lightbox-image',
  );
  await expect(lightbox).toBeVisible();
  await expect(lightboxImage).toHaveAttribute('src', /\/_ipx\//);
  await expect(lightboxImage).toHaveAttribute('srcset', /\/_ipx\/.+ 640w/);
  await expect(lightboxImage).toHaveAttribute('sizes', '100vw');

  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(previewButton).toBeFocused();
});

test('project content remains available without client-side JavaScript', async ({
  page,
}) => {
  await page.route(/\/_nuxt\/.*\.js$/, (route) => route.abort());
  await page.goto('/en/projects/shopify-theme');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Tiles' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: `${shopifyProject.caseStudy.overview.title} ${shopifyProject.caseStudy.overview.accent}`,
    }),
  ).toBeVisible();
  await expect(page.locator('.case-prose p').first()).toBeVisible();
});

test('an unknown case responds with 404', async ({ page }) => {
  const response = await page.goto('/en/projects/not-a-real-project');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: /home/i }),
  ).toBeVisible();
});

for (const width of [320, 768, 1024, 1440]) {
  test(`homepage and case fit the ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const path of [
      '/en',
      ...projectSlugs.map((slug) => `/en/projects/${slug}`),
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(
        dimensions.content,
        `${path} has no horizontal overflow`,
      ).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}

for (const path of [
  '/en',
  '/en/projects/vision-vpn',
  '/en/projects/shopify-theme',
]) {
  test(`${path} has no automatically detectable accessibility violations`, async ({
    page,
  }) => {
    await page.goto(path);

    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(result.violations).toEqual([]);
  });
}
