import type { Locale } from '../../lib/locales';

const articles = import.meta.glob<string>('./*.md', { import: 'default' });

export function getCaseArticleLoader(slug: string, locale: Locale) {
  const suffix = locale === 'ru' ? '.ru.md' : '.md';
  return articles[`./${slug}${suffix}`];
}
