import { mkdir, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { defineNuxtModule } from 'nuxt/kit';
import { build, context, type BuildOptions } from 'esbuild';

export default defineNuxtModule({
  async setup(_, nuxt) {
    const root = nuxt.options.rootDir;
    const require = createRequire(import.meta.url);
    const fontDir = resolve(root, 'public/fonts');
    await mkdir(fontDir, { recursive: true });
    for (const family of ['manrope', 'onest']) {
      for (const subset of ['cyrillic', 'latin']) {
        const file = `${family}-${subset}`;
        const source = require.resolve(
          `@fontsource-variable/${family}/files/${file}-wght-normal.woff2`,
        );
        await copyFile(source, resolve(fontDir, `${file}.woff2`));
      }
    }
    const options: BuildOptions = {
      absWorkingDir: root,
      entryPoints: {
        'locale-scroll': 'app/lib/browser-bootstrap/locale-scroll-entry.ts',
        'portfolio-bootstrap': 'app/lib/browser-bootstrap/index.ts',
      },
      outdir: 'public/scripts',
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: !nuxt.options.dev,
    };
    if (nuxt.options.dev) {
      // Watch performs the initial build and retries after edits, including
      // when the first build reports an unresolved import.
      const watcher = await context({ ...options, logLevel: 'warning' });
      nuxt.hook('close', () => watcher.dispose());
      await watcher.watch();
    } else {
      await build(options);
    }
  },
});
