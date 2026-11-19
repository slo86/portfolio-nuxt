<script setup lang="ts">
import { installSmoothScroll } from '~/lib/smooth-scroll';
const route = useRoute();
const { locale, messages } = usePortfolioLocale();
useHead(() => {
  const subsets = locale.value === 'ru' ? ['cyrillic', 'latin'] : ['latin'];
  return {
    htmlAttrs: { lang: locale.value },
    link: ['manrope', 'onest'].flatMap((family) =>
      subsets.map((subset) => ({
        rel: 'preload',
        as: 'font' as const,
        type: 'font/woff2',
        crossorigin: 'anonymous' as const,
        href: `/fonts/${family}-${subset}.woff2`,
      })),
    ),
  };
});
onMounted(() => {
  watch(
    () => route.path,
    (_path, _previousPath, onCleanup) => onCleanup(installSmoothScroll()),
    { immediate: true, flush: 'post' },
  );
});
</script>
<template>
  <div class="portfolio-document">
    <a href="#main-content" class="skip-link">{{ messages.skipToContent }}</a>
    <PortfolioHeader />
    <NuxtPage :page-key="(route) => route.path" />
    <PortfolioFooter />
  </div>
</template>
