<script setup lang="ts">
import type { ProjectContactCardContent } from '~/types/content';
defineProps<{ content: ProjectContactCardContent; index: number }>();
</script>

<template>
  <article
    class="project-card project-contact-card"
    data-reveal="true"
    :data-reveal-delay="String(Math.min(index, 4))"
  >
    <a
      href="#contact"
      class="project-contact-link"
      :aria-label="content.linkLabel"
      ><div class="project-art" aria-hidden="true">
        <PortfolioImage
          src="/images/project-contact.svg"
          alt=""
          fill
          class="project-contact-art"
          sizes="(max-width: 700px) calc(100vw - 32px), 50vw"
        />
      </div>
      <div class="project-card-shade" aria-hidden="true" />
      <div class="project-card-top">
        <span class="project-category"
          >{{ String(index).padStart(2, '0') }} <span aria-hidden="true">/</span
          >{{ ' ' }}{{ content.eyebrow }}</span
        >
      </div>
      <div class="project-card-bottom">
        <div class="project-card-copy">
          <span class="project-card-rule" aria-hidden="true" />
          <h3>{{ content.title }}</h3>
          <p>{{ content.summary }}</p>
          <div class="project-tags">
            <span v-for="tag in content.tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
        <span class="project-arrow" aria-hidden="true"
          ><PortfolioIcon name="Plus" width="27" height="27"
        /></span></div
    ></a>
  </article>
</template>
