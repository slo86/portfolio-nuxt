export const locales = ['ru', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ru';

export const localeSwitchScrollStorageKey =
  'portfolio:locale-switch-scroll-position';

export function getLocalePrefix(locale: Locale): '' | '/en' {
  return locale === defaultLocale ? '' : '/en';
}

export function getProjectPath(slug: string): `/projects/${string}` {
  return `/projects/${slug}`;
}

export function localizePath(locale: Locale, path: `/${string}` = '/') {
  const prefix = getLocalePrefix(locale);

  if (path === '/') return prefix || '/';
  return `${prefix}${path}`;
}

export function getLanguageAlternates(path: `/${string}` = '/') {
  return {
    ru: localizePath('ru', path),
    en: localizePath('en', path),
    'x-default': localizePath(defaultLocale, path),
  };
}

export function getUnlocalizedPath(pathname: string): `/${string}` {
  // Also accept links using the old explicit Russian prefix.
  return (pathname.replace(/^\/(?:en|ru)(?=\/|$)/, '') || '/') as `/${string}`;
}

export function switchLocalePath(pathname: string, locale: Locale) {
  return localizePath(locale, getUnlocalizedPath(pathname));
}
