<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
import type { Locale } from '~/lib/locales';
import { getProjects } from '~/lib/catalog';
defineProps<{ locale: Locale; messages: Dictionary['projects'] }>();
</script>

<template>
  <section
    id="work"
    aria-labelledby="work-title"
    class="projects-section"
    data-hash-section
  >
    <div class="projects-inner">
      <header class="projects-heading">
        <div class="projects-heading-main">
          <p class="projects-kicker" data-reveal="true">
            <span aria-hidden="true" />{{ messages.kicker }}
          </p>
          <h2 id="work-title" data-reveal="true" data-reveal-delay="1">
            {{ messages.title }} <em>{{ messages.accent }}</em>
          </h2>
        </div>
        <p class="projects-intro" data-reveal="true" data-reveal-delay="2">
          {{ messages.intro }}
        </p>
        <a
          class="approach-cta"
          href="#skills"
          data-reveal="true"
          data-reveal-delay="3"
          >{{ messages.cta }}
          <PortfolioIcon name="ArrowRight" width="24" height="24"
        /></a>
      </header>
      <ProjectGrid
        :projects="getProjects(locale)"
        :locale="locale"
        :conceptProjectLabel="messages.conceptProject"
        :contactCard="messages.contactCard"
      />
    </div>
  </section>
</template>
