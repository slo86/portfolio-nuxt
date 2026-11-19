<script setup lang="ts">
import useEmblaCarousel from 'embla-carousel-vue';
import type { Dictionary } from '~/content/i18n';
import type { ProjectCaseStudy } from '~/types/content';
defineProps<{
  images: ProjectCaseStudy['gallery'];
  projectTitle: string;
  messages: Dictionary['caseStudy'];
}>();
const previewIndex = shallowRef<number | null>(null);
const [emblaRef, api] = useEmblaCarousel({
  align: 'start',
  loop: false,
  dragFree: false,
  skipSnaps: false,
  containScroll: 'trimSnaps',
  duration: 24,
  breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
});
const { canScrollPrev, canScrollNext, navigate } = useCaseCarousel(api);
useShortSwipeSnap(api);
function preloadShowcaseLightbox() {
  void import('./ShowcaseLightbox.vue').catch(() => {});
}
</script>

<template>
  <div class="case-showcase-carousel" data-reveal="true">
    <div
      ref="emblaRef"
      class="case-showcase-viewport"
      role="region"
      :aria-roledescription="messages.lightbox.carousel"
      :aria-label="`${projectTitle}: ${messages.visualShowcase}`"
    >
      <div class="case-showcase-container">
        <div
          v-for="(image, index) in images"
          :key="`${image.src}-${index}`"
          class="case-showcase-item"
          :style="{ aspectRatio: `${image.width} / ${image.height}` }"
          role="group"
          :aria-roledescription="messages.showcaseImage"
          :aria-label="`${index + 1} / ${images.length}`"
        >
          <figure class="case-showcase-slide">
            <button
              type="button"
              class="case-showcase-preview"
              :aria-label="`${messages.openImagePreview}: ${image.alt}`"
              aria-haspopup="dialog"
              @click="previewIndex = index"
              @focus="preloadShowcaseLightbox"
              @mouseenter="preloadShowcaseLightbox"
            >
              <PortfolioImage
                v-bind="image"
                :loading="index < 2 ? 'eager' : 'lazy'"
                sizes="(max-width: 767px) calc(100vw - 32px), 88vw"
                :draggable="false"
              />
            </button>
          </figure>
        </div>
      </div>
    </div>
    <CaseCarouselControls
      class="case-showcase-controls"
      :label="messages.showcaseNavigation"
      :previous-label="messages.previousShowcaseImage"
      :next-label="messages.nextShowcaseImage"
      :can-scroll-prev="canScrollPrev"
      :can-scroll-next="canScrollNext"
      @navigate="navigate"
    />
    <LazyShowcaseLightbox
      v-if="previewIndex !== null"
      :images="images"
      :index="previewIndex"
      @close="previewIndex = null"
      :messages="messages.lightbox"
    />
  </div>
</template>
