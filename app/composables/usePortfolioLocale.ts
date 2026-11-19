import { getDictionary } from '~/content/i18n';
import { localizePath, type Locale } from '~/lib/locales';

export function usePortfolioLocale() {
  const route = useRoute();
  const locale = computed<Locale>(() =>
    /^\/en(?:\/|$)/.test(route.path) ? 'en' : 'ru',
  );
  const messages = computed(() => getDictionary(locale.value));
  const homeHref = computed(() => localizePath(locale.value));
  return { locale, messages, homeHref };
}
