<script setup lang="ts">
const { messages: dictionary, homeHref } = usePortfolioLocale();
const messages = computed(() => dictionary.value.notFound);
if (import.meta.server) setResponseStatus(404);
useHead(() => ({
  title: messages.value.title,
  meta: [{ name: 'robots', content: 'noindex' }],
}));
</script>

<template>
  <main id="main-content" :tabindex="-1">
    <div class="site-container not-found">
      <span class="eyebrow section-index">{{ messages.eyebrow }}</span>
      <h1>{{ messages.title }}</h1>
      <p>{{ messages.description }}</p>
      <NuxtLink
        :to="homeHref"
        class="button button-dark"
        :aria-label="messages.backHomeAriaLabel"
        >{{ messages.backHome }}<PortfolioIcon name="ArrowRight"
      /></NuxtLink>
    </div>
  </main>
</template>
