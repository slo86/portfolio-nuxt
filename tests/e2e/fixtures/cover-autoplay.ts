import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, type Page } from '@playwright/test';
import ts from 'typescript';
import type { ProjectCoverAutoplay } from '../../../app/types/content';

// Exercise the real plugin in a browser without adding test routes or autoplay
// settings to the authored portfolio. All fixture requests stay inside Playwright.
export async function openCoverAutoplay(
  page: Page,
  options: ProjectCoverAutoplay,
) {
  const adapter = ts
    .transpileModule(
      readFileSync(resolve('app/lib/createCoverAutoplay.ts'), 'utf8'),
      {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2020,
        },
      },
    )
    .outputText.replace("'embla-carousel-autoplay'", "'./autoplay.js'");
  const modules: Record<string, string> = {
    'adapter.js': adapter,
    'embla.js': readFileSync(
      resolve('node_modules/embla-carousel/esm/embla-carousel.esm.js'),
      'utf8',
    ),
    'autoplay.js': readFileSync(
      resolve(
        'node_modules/embla-carousel-autoplay/esm/embla-carousel-autoplay.esm.js',
      ),
      'utf8',
    ),
  };
  await page.clock.install({ time: new Date('2026-11-05T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-05T12:00:00Z'));
  await page.route('**/__carousel-test__/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.split('/').pop()!;
    if (modules[filename]) {
      await route.fulfill({
        contentType: 'text/javascript',
        body: modules[filename],
      });
      return;
    }
    await route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><html lang="en"><head><title>Autoplay fixture</title>
        <style>
          .case-hero { width:320px; margin:50px; }
          .viewport { overflow:hidden; }
          .container { display:flex; touch-action:pan-y pinch-zoom; }
          .slide { flex:0 0 100%; height:180px; background:#ddd; }
        </style></head><body>
        <section class="case-hero">
          <div class="viewport"><div class="container">
            <div class="slide">First</div><div class="slide">Second</div><div class="slide">Third</div>
          </div></div>
          <button id="next">Next cover</button>
        </section>
        <button id="outside">Outside carousel</button>
        <output id="selected"></output>
        <script type="module">
          import Embla from './embla.js';
          import { createCoverAutoplay } from './adapter.js';
          const autoplay = createCoverAutoplay(${JSON.stringify(options)});
          const api = Embla(document.querySelector('.viewport'), { duration:0, loop:false }, [autoplay]);
          const update = () => {
            document.querySelector('#selected').textContent = String(api.selectedScrollSnap());
            document.body.dataset.motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'no-preference';
          };
          api.on('select', update).on('reInit', update);
          document.querySelector('#next').onclick = () => { autoplay.onNavigation(); api.scrollNext(); };
          update();
          document.body.dataset.ready = 'true';
        </script></body></html>`,
    });
  });
  await page.goto('/__carousel-test__/');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
}
