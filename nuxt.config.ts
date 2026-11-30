import {
  caseStudySlugs,
  portfolioPagePaths,
} from './app/content/case-studies/registry';
import { categories, skills } from './app/content/skills';
import { getProjects } from './app/lib/catalog';
import { locales, localizePath, switchLocalePath } from './app/lib/locales';
import { resolveSiteUrl, validateContent } from './app/lib/validation';
import { caseMarkdown } from './scripts/case-markdown';

for (const locale of locales) {
  validateContent({
    projects: getProjects(locale),
    categories,
    skills,
    caseStudySlugs,
  });
}
const routes = portfolioPagePaths.flatMap((path) =>
  locales.map((locale) => localizePath(locale, path)),
);

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  hooks: {
    'build:manifest'(manifest) {
      // Each case imports its own article. Nuxt otherwise prefetches every translation.
      for (const [id, chunk] of Object.entries(manifest)) {
        if (id.startsWith('content/case-studies/') && id.endsWith('.md')) {
          chunk.prefetch = false;
        }
      }
    },
    'pages:extend'(pages) {
      for (const page of [...pages]) {
        if (page.name === 'index' || page.name === 'projects-slug') {
          pages.push({
            ...page,
            name: 'en-' + page.name,
            path: switchLocalePath(page.path, 'en'),
          });
        }
      }
    },
  },
  devtools: { enabled: false },
  modules: ['@nuxt/image', './scripts/browser-scripts'],
  css: [
    'lenis/dist/lenis.css',
    '~/assets/styles/fonts.css',
    '~/assets/styles/globals.css',
    '~/assets/styles/navigation.css',
    '~/assets/styles/hero.css',
    '~/assets/styles/projects.css',
    '~/assets/styles/case-study.css',
    '~/assets/styles/skills.css',
    '~/assets/styles/approach.css',
    '~/assets/styles/contact.css',
  ],
  app: {
    head: {
      bodyAttrs: { id: 'top' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' }],
      script: [
        { src: '/scripts/locale-scroll.js', tagPriority: 'critical' },
        { src: '/scripts/portfolio-bootstrap.js', defer: true },
      ],
    },
  },
  runtimeConfig: {
    public: {
      siteUrl: resolveSiteUrl(
        process.env.NUXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL,
      ),
    },
  },
  image: { provider: 'ipx', quality: 75 },
  nitro: {
    prerender: {
      routes: [...routes, '/robots.txt', '/sitemap.xml', '/opengraph-image'],
      crawlLinks: false,
      failOnError: true,
    },
  },
  vite: {
    plugins: [caseMarkdown()],
    $client: {
      build: {
        // Nuxt's preload transform needs source maps only during the build.
        sourcemap: true,
        rollupOptions: { output: { sourcemap: false } },
      },
    },
  },
});
