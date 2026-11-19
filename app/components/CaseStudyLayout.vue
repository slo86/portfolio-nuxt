<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
import type { Project } from '~/types/content';
import { getSkillNames } from '~/lib/catalog';
const props = defineProps<{
  project: Project;
  messages: Dictionary['caseStudy'];
  article: string;
}>();
const { homeHref } = usePortfolioLocale();
const primaryCover = computed(() => props.project.cover[0]);
const facts = computed(() => [
  { label: props.messages.facts.role, value: props.project.role },
  {
    label: props.messages.facts.stack,
    value: getSkillNames(props.project.skillIds).join(' · '),
  },
  { label: props.messages.facts.period, value: props.project.period },
  {
    label: props.messages.facts.outcome,
    value: props.project.caseStudy.outcome,
  },
]);
</script>

<template>
  <article class="project-case-page" :data-project="project.slug">
    <header id="project" class="case-hero">
      <CaseHeroSlideshow
        v-if="project.cover.length > 1"
        :covers="project.cover"
        :autoplay="project.coverAutoplay"
        :project-title="project.title"
        :messages="messages"
      />
      <template v-else>
        <figure class="case-hero-media">
          <PortfolioImage
            :src="primaryCover.src"
            :alt="primaryCover.alt"
            :width="primaryCover.width"
            :height="primaryCover.height"
            preload
            loading="eager"
            sizes="100vw"
          />
        </figure>
        <div class="case-hero-shade" aria-hidden="true" />
        <CaseHeroContent
          :cover="primaryCover"
          :project-title="project.title"
          :messages="messages"
        />
      </template>
    </header>
    <section
      id="details"
      class="case-facts-section"
      :aria-label="messages.details"
    >
      <div class="case-shell">
        <dl class="case-facts">
          <div
            v-for="({ label, value }, index) in facts"
            :key="label"
            data-reveal="true"
            :data-reveal-delay="String(index)"
          >
            <dt class="case-fact-label">{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <section id="overview" class="case-section case-overview">
      <div class="case-shell case-overview-grid">
        <div class="case-overview-heading">
          <p class="case-section-label" data-reveal="true">
            {{ messages.overview }}
          </p>
          <h2 data-reveal="true" data-reveal-delay="1">
            {{ project.caseStudy.overview.title }}{{ ' '
            }}<em>{{ project.caseStudy.overview.accent }}</em>
          </h2>
        </div>
        <div class="case-prose" v-html="article" />
      </div>
    </section>
    <section id="showcase" class="case-section case-showcase">
      <div class="case-shell">
        <p class="case-section-label" data-reveal="true">
          {{ messages.showcase }}
        </p>
        <CaseShowcaseCarousel
          :images="project.caseStudy.gallery"
          :project-title="project.title"
          :messages="messages"
        />
      </div>
    </section>
    <section id="results" class="case-section case-results">
      <div class="case-shell">
        <h2 class="case-section-label case-results-heading" data-reveal="true">
          {{ messages.results }}
        </h2>
        <dl class="case-results-grid">
          <div
            v-for="(result, index) in project.caseStudy.results"
            :key="`${result.value}-${result.label}`"
            :data-kind="result.kind"
            data-reveal="true"
            :data-reveal-delay="index"
          >
            <dt
              :style="{
                '--result-value-length': result.value.length,
              }"
            >
              {{ result.value }}
            </dt>
            <dd>{{ result.label }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <section id="contact" class="case-contact">
      <div class="case-shell">
        <p class="case-section-label" data-reveal="true">
          {{ messages.letsTalk }}
        </p>
        <div class="case-contact-grid">
          <h2 data-reveal="true" data-reveal-delay="1">
            {{ messages.contactTitle }} <em>{{ messages.contactAccent }}</em>
          </h2>
          <div class="case-contact-copy">
            <p data-reveal="true" data-reveal-delay="2">
              {{ messages.contactDescription }}
            </p>
            <NuxtLink
              class="case-contact-button"
              :to="`${homeHref}#contact`"
              data-reveal="true"
              data-reveal-delay="3"
              >{{ messages.contactButton }}
              <PortfolioIcon name="ArrowRight" width="17" height="17"
            /></NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>
