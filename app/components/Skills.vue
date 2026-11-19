<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
defineProps<{ messages: Dictionary['skills'] }>();
</script>

<template>
  <section
    id="skills"
    aria-labelledby="skills-title"
    class="section-block skills-section"
    data-hash-section
  >
    <div class="skills-shell">
      <div class="skills-feature">
        <div class="skills-intro">
          <p class="skills-kicker" data-reveal="true">
            <span aria-hidden="true" />{{ messages.kicker }}
          </p>
          <h2 id="skills-title" data-reveal="true" data-reveal-delay="1">
            {{ messages.title }} <em>{{ messages.accent }}</em>
          </h2>
          <p class="skills-lede" data-reveal="true" data-reveal-delay="2">
            {{ messages.description }}
          </p>
          <a
            class="skills-cta"
            href="#contact"
            data-reveal="true"
            data-reveal-delay="3"
            >{{ messages.cta }}
            <PortfolioIcon name="ArrowRight" width="25" height="25"
          /></a>
        </div>
        <div class="skills-art">
          <div
            class="skills-note"
            aria-hidden="true"
            data-reveal="true"
            data-reveal-delay="3"
          >
            <span>{{ messages.note }}</span><svg
              viewBox="0 0 70 70"
              fill="none"
            >
              <path
                d="M10 5c4 26 16 39 44 41m0 0-13-10m13 10-11 9"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <PortfolioImage
            src="/images/skills-mosaic-reference-v3.png"
            :alt="messages.imageAlt"
            :width="1446"
            :height="1088"
            sizes="(max-width: 680px) 120vw, (max-width: 1100px) 54vw, 58vw"
            class="skill-mosaic-image"
          />
        </div>
      </div>
    </div>
  </section>
</template>
