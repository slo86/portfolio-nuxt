import { portfolioPagePaths } from '../../app/content/case-studies/registry';
import { getLanguageAlternates, locales } from '../../app/lib/locales';

export default defineEventHandler((event) => {
  const origin = useRuntimeConfig(event).public.siteUrl;
  const absolute = (path: string) =>
    new URL(path, origin).href.replaceAll('&', '&amp;');
  const entries = portfolioPagePaths.flatMap((path) => {
    const alternates = getLanguageAlternates(path);
    const links = Object.entries(alternates)
      .map(
        ([lang, href]) =>
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(href)}"/>`,
      )
      .join('');
    const priority = path === '/' ? '1' : '0.8';
    return locales.map(
      (locale) =>
        `<url><loc>${absolute(alternates[locale])}</loc>${links}<priority>${priority}</priority></url>`,
    );
  });

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('\n')}</urlset>`;
});
