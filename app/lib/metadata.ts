import { getDictionary } from '../content/i18n';
import { siteConfig } from '../content/site';
import {
  getLanguageAlternates,
  getProjectPath,
  localizePath,
  type Locale,
} from './locales';
import type { Project } from '../types/content';

export function createSiteMetadata(locale: Locale, project?: Project) {
  const messages = getDictionary(locale).metadata;
  const path = project ? getProjectPath(project.slug) : '/';
  const title = project
    ? project.title
    : siteConfig.name + ' — ' + messages.role;
  const image = project?.cover[0];
  return {
    title: project ? title + ' — ' + siteConfig.name : title,
    description: project?.summary ?? messages.description,
    alternates: {
      canonical: localizePath(locale, path),
      languages: getLanguageAlternates(path),
    },
    openGraph: {
      title,
      type: project ? ('article' as const) : ('website' as const),
      siteName: messages.siteName,
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      alternateLocale: locale === 'ru' ? 'en_US' : 'ru_RU',
      images: [
        {
          url: image?.src ?? '/opengraph-image',
          width: image?.width ?? 1200,
          height: image?.height ?? 630,
          alt: image?.alt ?? messages.ogImageAlt,
        },
      ] as const,
    },
  };
}
