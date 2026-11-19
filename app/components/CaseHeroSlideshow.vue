<script setup lang="ts">
import useEmblaCarousel from 'embla-carousel-vue';
import Fade from 'embla-carousel-fade';
import { createCoverAutoplay } from '~/lib/createCoverAutoplay';
import type { Dictionary } from '~/content/i18n';
import type { ProjectCover, ProjectCoverAutoplay } from '~/types/content';
const props = defineProps<{
  covers: readonly [ProjectCover, ...ProjectCover[]];
  autoplay?: ProjectCoverAutoplay;
  projectTitle: string;
  messages: Dictionary['caseStudy'];
}>();
const autoplayPlugin = props.autoplay
  ? createCoverAutoplay(props.autoplay)
  : undefined;
const [emblaRef, api] = useEmblaCarousel(
  {
    loop: false,
    containScroll: false,
    duration: 24,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
  },
  autoplayPlugin ? [Fade(), autoplayPlugin] : [Fade()],
);
const { selectedIndex, canScrollPrev, canScrollNext, navigate } =
  useCaseCarousel(api, autoplayPlugin?.onNavigation);
const activeCover = computed(
  () => props.covers[selectedIndex.value] ?? props.covers[0],
);
</script>

<template>
  <div
    ref="emblaRef"
    class="case-hero-media case-hero-viewport"
    role="region"
    :aria-roledescription="messages.lightbox.carousel"
    :aria-label="`${projectTitle}: ${messages.covers}`"
  >
    <div class="case-hero-container">
      <div
        v-for="(cover, index) in covers"
        :key="`${cover.src}-${cover.title}`"
        class="case-hero-slide"
        role="group"
        :aria-roledescription="messages.cover"
        :aria-label="`${index + 1} / ${covers.length}`"
        :aria-hidden="index !== selectedIndex"
      >
        <PortfolioImage
          :src="cover.src"
          :alt="cover.alt"
          :width="cover.width"
          :height="cover.height"
          fill
          :preload="index === 0"
          :loading="index === 0 ? 'eager' : 'lazy'"
          sizes="100vw"
          :draggable="false"
        />
      </div>
    </div>
  </div>
  <div class="case-hero-shade" aria-hidden="true" />
  <CaseCarouselControls
    class="case-shell case-hero-controls"
    :label="messages.coverNavigation"
    :previous-label="messages.previousCover"
    :next-label="messages.nextCover"
    :can-scroll-prev="canScrollPrev"
    :can-scroll-next="canScrollNext"
    @navigate="navigate"
  />
  <span class="sr-only" role="status" :aria-live="autoplay ? 'off' : 'polite'"
    >{{ messages.cover }}: {{ selectedIndex + 1 }} / {{ covers.length }}</span
  >
  <CaseHeroContent
    :key="selectedIndex"
    :cover="activeCover"
    :project-title="projectTitle"
    animate
    :messages="messages"
  />
</template>
