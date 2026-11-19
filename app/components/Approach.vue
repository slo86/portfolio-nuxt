<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
defineProps<{ messages: Dictionary['approach'] }>();
const approachIcons = [
  'UnderstandIcon',
  'BuildIcon',
  'ImproveIcon',
  'CollaborateIcon',
];
</script>

<template>
  <section
    id="about"
    aria-labelledby="approach-title"
    class="approach-section"
    data-hash-section
  >
    <div class="approach-inner">
      <header class="approach-heading">
        <div class="approach-heading-main">
          <p class="approach-kicker" data-reveal="true">
            <span aria-hidden="true" />{{ messages.kicker }}
          </p>
          <h2 id="approach-title" data-reveal="true" data-reveal-delay="1">
            {{ messages.title }}<br />{{ ' ' }}<em>{{ messages.accent }}</em>
          </h2>
        </div>
        <p class="approach-intro" data-reveal="true" data-reveal-delay="2">
          {{ messages.intro }}
        </p>
        <a
          class="approach-cta"
          href="#contact"
          data-reveal="true"
          data-reveal-delay="3"
          >{{ messages.cta }}
          <PortfolioIcon name="ArrowRight" width="24" height="24"
        /></a>
      </header>
      <ol class="approach-steps">
        <li
          v-for="({ title, description }, index) in messages.steps"
          class="approach-step"
          :key="title"
          data-reveal="true"
          :data-reveal-delay="String(index + 1)"
        >
          <div class="approach-step-top">
            <span class="approach-step-icon"
              ><PortfolioIcon
                :name="approachIcons[index] || 'UnderstandIcon'" /></span
            ><span class="approach-step-number" aria-hidden="true">{{
              String(index + 1).padStart(2, '0')
            }}</span>
          </div>
          <h3>{{ title }}</h3>
          <p>{{ description }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
