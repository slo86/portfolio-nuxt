<script setup lang="ts">
import { saveLocaleScroll } from '~/lib/browser-bootstrap/locale-scroll';
import { locales, switchLocalePath, type Locale } from '~/lib/locales';
import { isPlainPrimaryClick } from '~/lib/navigation';

const { locale, messages } = usePortfolioLocale();
const route = useRoute();
const router = useRouter();
const languages = computed(() =>
  locales.map((language) => ({
    language,
    href: switchLocalePath(route.path, language),
  })),
);

function changeLanguage(event: MouseEvent, language: Locale) {
  const anchor = event.currentTarget as HTMLAnchorElement;
  const destination = new URL(anchor.href);
  // Scrollspy can update the fragment independently of Vue Router.
  destination.search = window.location.search;
  destination.hash = window.location.hash;
  anchor.href = destination.href;

  if (
    !isPlainPrimaryClick(event) ||
    (anchor.target && anchor.target !== '_self')
  )
    return;
  event.preventDefault();
  if (language === locale.value) return;

  saveLocaleScroll(destination, anchor);
  void router.push(
    destination.pathname + destination.search + destination.hash,
  );
}
</script>

<template>
  <nav class="language-switcher" :aria-label="messages.languageSwitcherLabel">
    <a
      v-for="{ language, href } in languages"
      :key="language"
      :href="href"
      :hreflang="language"
      :lang="language"
      :aria-current="language === locale ? 'page' : undefined"
      @click="changeLanguage($event, language)"
      >{{ language.toUpperCase() }}</a
    >
  </nav>
</template>
