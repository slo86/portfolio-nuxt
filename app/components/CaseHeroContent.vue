<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
import type { ProjectCover } from '~/types/content';
const props = defineProps<{
  cover: ProjectCover;
  projectTitle: string;
  animate?: boolean;
  messages: Dictionary['caseStudy'];
}>();
const reveal = computed(() => !props.animate);
const { homeHref } = usePortfolioLocale();
const linkedSummary = computed(() => {
  const { summary, summaryLink } = props.cover;
  if (!summaryLink) return;
  const start = summary.indexOf(summaryLink.label);
  if (start < 0) return;
  return {
    before: summary.slice(0, start),
    link: summaryLink,
    after: summary.slice(start + summaryLink.label.length),
  };
});
</script>

<template>
  <div class="case-shell case-hero-content">
    <div class="case-hero-copy" :class="{ 'case-hero-copy--fade': animate }">
      <p class="case-section-label" :data-reveal="reveal || undefined">
        <NuxtLink :to="`${homeHref}#work`">{{
          messages.projects
        }}</NuxtLink><span aria-hidden="true">{{ ' / ' }}</span
        ><span>{{ projectTitle }}</span>
      </p>
      <h1
        :data-reveal="reveal || undefined"
        :data-reveal-delay="reveal ? '1' : undefined"
      >
        {{ cover.title }}
      </h1>
      <p
        class="case-summary"
        :data-reveal="reveal || undefined"
        :data-reveal-delay="reveal ? '2' : undefined"
      >
        <template v-if="linkedSummary"
          >{{ linkedSummary.before
          }}<a :href="linkedSummary.link.href">{{ linkedSummary.link.label }}</a
          >{{ linkedSummary.after }}</template
        >
        <template v-else>{{ cover.summary }}</template>
      </p>
      <div
        v-if="cover.links.length"
        class="case-links"
        :aria-label="messages.projectLinks"
      >
        <a
          v-for="(link, index) in cover.links"
          :key="`${link.kind}-${link.label}`"
          :href="link.href"
          :class="index === 0 ? 'case-button' : 'case-text-link'"
          :data-reveal="reveal || undefined"
          :data-reveal-delay="reveal ? index + 3 : undefined"
          >{{ link.label }}
          <PortfolioIcon name="ArrowUpRight" width="16" height="16"
        /></a>
      </div>
    </div>
  </div>
</template>
