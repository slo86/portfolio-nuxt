import type { Locale } from '~/lib/locales';
import { createSiteMetadata } from '~/lib/metadata';
import type { Project } from '~/types/content';

export function usePortfolioHead(locale: Locale, project?: Project) {
  const origin = useRuntimeConfig().public.siteUrl;
  const absolute = (path: string) =>
    path === '/' ? new URL(origin).origin : new URL(path, origin).href;
  const { title, description, alternates, openGraph } = createSiteMetadata(
    locale,
    project,
  );
  const canonical = absolute(alternates.canonical);
  const [image] = openGraph.images;
  const imageUrl = absolute(image.url);

  useHead({
    link: [
      { rel: 'canonical', href: canonical },
      ...Object.entries(alternates.languages).map(([hreflang, path]) => ({
        rel: 'alternate',
        hreflang,
        href: absolute(path),
      })),
    ],
  });
  useSeoMeta({
    title,
    description,
    ogTitle: openGraph.title,
    ogDescription: description,
    ogType: openGraph.type,
    ogUrl: canonical,
    ogSiteName: openGraph.siteName,
    ogLocale: openGraph.locale,
    ogLocaleAlternate: openGraph.alternateLocale,
    ogImage: imageUrl,
    ogImageWidth: image.width,
    ogImageHeight: image.height,
    ogImageAlt: image.alt,
    twitterCard: 'summary_large_image',
    twitterTitle: openGraph.title,
    twitterDescription: description,
    twitterImage: imageUrl,
    twitterImageWidth: image.width,
    twitterImageHeight: image.height,
    twitterImageAlt: image.alt,
  });
}
