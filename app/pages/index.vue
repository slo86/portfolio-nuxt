<script setup lang="ts">
import { siteConfig } from '~/content/site';
import { installSectionHashSync } from '~/lib/section-hash';
const { locale, messages } = usePortfolioLocale();
usePortfolioHead(locale.value);
usePageReveal();
let cleanup: (() => void) | undefined;
onMounted(() => {
  cleanup = installSectionHashSync();
});
onBeforeUnmount(() => cleanup?.());
</script>
<template>
  <main id="main-content" class="home-page" tabindex="-1">
    <Hero
      :messages="messages.hero"
      :role="messages.metadata.role"
      :show-cv-button="siteConfig.showCvButton"
      :cv-url="siteConfig.cvUrls?.[locale]"
    />
    <Projects :messages="messages.projects" :locale="locale" />
    <Skills :messages="messages.skills" />
    <Approach :messages="messages.approach" />
    <Contact :messages="messages.contact" />
  </main>
</template>
