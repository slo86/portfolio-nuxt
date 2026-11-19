import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it } from 'vitest';
import Hero from '@/components/Hero.vue';
import { getDictionary } from '@/content/i18n';

describe('optional CV download', () => {
  it.each(['en', 'ru'] as const)(
    'requires both an enabled flag and a URL in %s',
    async (locale) => {
      const dictionary = getDictionary(locale);
      const render = (showCvButton: boolean, cvUrl?: string) => {
        const app = createSSRApp({
          render: () =>
            h(Hero, {
              messages: dictionary.hero,
              role: dictionary.metadata.role,
              showCvButton,
              cvUrl,
            }),
        });
        app.component('PortfolioImage', { render: () => h('img') });
        app.component('PortfolioIcon', { render: () => h('svg') });
        return renderToString(app);
      };
      expect(await render(false, '/cv/example.pdf')).not.toContain(
        'hero-cv-link',
      );
      expect(await render(true)).not.toContain('hero-cv-link');
      const enabled = await render(true, '/cv/example.pdf');
      expect(enabled).toContain('href="/cv/example.pdf" download');
      expect(enabled).toContain(dictionary.hero.downloadCv);
    },
  );
});
