<script setup lang="ts">
import { getSkillNames } from '~/lib/catalog';
import { getProjectPath, localizePath, type Locale } from '~/lib/locales';
import type { Project } from '~/types/content';
const props = defineProps<{
  project: Project;
  index: number;
  locale: Locale;
  conceptProjectLabel: string;
}>();
const projectCoverSizes = '(max-width: 700px) calc(100vw - 32px), 50vw';
const primaryCover = computed(() => props.project.cover[0]);
const secondaryCover = computed(() => props.project.cover[1]);
const tags = computed(() =>
  getSkillNames(
    (props.project.tagSkillIds ?? props.project.skillIds).slice(0, 5),
  ),
);
const projectHref = computed(() =>
  localizePath(props.locale, getProjectPath(props.project.slug)),
);
</script>

<template>
  <article
    class="project-card"
    :class="`project-${project.slug}`"
    data-reveal="true"
    :data-reveal-delay="String(Math.min(index, 4))"
  >
    <div class="project-art">
      <PortfolioImage
        :src="primaryCover.src"
        :width="primaryCover.width"
        :height="primaryCover.height"
        alt=""
        fill
        :sizes="projectCoverSizes"
        :loading="index === 1 ? 'eager' : 'lazy'"
      /><PortfolioImage
        v-if="secondaryCover"
        :src="secondaryCover.src"
        :width="secondaryCover.width"
        :height="secondaryCover.height"
        alt=""
        fill
        hover-only
        class="project-art-secondary"
        :sizes="projectCoverSizes"
      />
    </div>
    <div class="project-card-shade" aria-hidden="true" />
    <div class="project-card-top">
      <span class="project-category"
        >{{ String(index).padStart(2, '0') }} <span aria-hidden="true">/</span
        >{{ ' ' }}{{ project.category }}</span
      ><template v-if="project.sample"
        ><span class="project-sample">{{ conceptProjectLabel }}</span></template
      >
    </div>
    <div class="project-card-bottom">
      <div class="project-card-copy">
        <span class="project-card-rule" aria-hidden="true" />
        <h3>
          <NuxtLink :to="projectHref" class="project-title-link">{{
            project.title
          }}</NuxtLink>
        </h3>
        <p>{{ project.summary }}</p>
        <div class="project-tags">
          <span v-for="name in tags" :key="name">{{ name }}</span>
        </div>
      </div>
      <NuxtLink
        :to="projectHref"
        class="project-arrow"
        :aria-label="project.title"
        ><PortfolioIcon name="ArrowUpRight" width="27" height="27"
      /></NuxtLink>
    </div>
  </article>
</template>
