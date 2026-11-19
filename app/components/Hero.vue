<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
defineProps<{
  messages: Dictionary['hero'];
  role: string;
  showCvButton: boolean;
  cvUrl?: string;
}>();
</script>

<template>
  <section
    id="home"
    aria-labelledby="hero-title"
    class="hero"
    data-hash-section
  >
    <PortfolioImage
      src="/images/hero-portrait-v2.webp"
      alt=""
      :width="1672"
      :height="941"
      fill
      preload
      sizes="100vw"
      class="hero-image"
    />
    <div class="hero-shade" aria-hidden="true" />
    <div class="site-container hero-inner">
      <div class="hero-copy">
        <p class="hero-kicker" data-reveal="true">
          <span class="hero-rule" aria-hidden="true" />{{ role }}
          <span class="hero-kicker-divider">/</span>{{ ' '
          }}{{ messages.experience }}
        </p>
        <h1 id="hero-title" data-reveal="true" data-reveal-delay="1">
          {{ messages.title }}<span>.</span>
        </h1>
        <p class="hero-description" data-reveal="true" data-reveal-delay="2">
          {{ messages.description }}
        </p>
        <p class="hero-detail" data-reveal="true" data-reveal-delay="3">
          {{ messages.detail }}
        </p>
        <div class="hero-actions" data-reveal="true" data-reveal-delay="4">
          <a href="#work" class="header-cta hero-work-link"
            >{{ messages.exploreWork }}
            <PortfolioIcon name="ArrowRight" width="17" height="17" /></a
          ><template v-if="showCvButton && cvUrl"
            ><a class="hero-cv-link" :href="cvUrl" download
              >{{ messages.downloadCv }}
              <PortfolioIcon name="DownloadIcon" width="17" height="17" /></a
          ></template>
        </div>
      </div>
      <div
        class="hero-side-note"
        aria-hidden="true"
        data-reveal="true"
        data-reveal-delay="4"
      >
        <span />{{ messages.sideNote }}<span />
      </div>
    </div>
  </section>
</template>
