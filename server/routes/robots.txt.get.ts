export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return (
    'User-Agent: *\nAllow: /\n\nSitemap: ' +
    new URL('/sitemap.xml', useRuntimeConfig(event).public.siteUrl).href +
    '\n'
  );
});
