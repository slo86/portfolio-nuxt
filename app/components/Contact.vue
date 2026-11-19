<script setup lang="ts">
import type { Dictionary } from '~/content/i18n';
import { siteConfig } from '~/content/site';
defineProps<{ messages: Dictionary['contact'] }>();
</script>

<template>
  <section
    id="contact"
    aria-labelledby="contact-title"
    class="contact-section"
    data-hash-section
  >
    <PortfolioImage
      class="contact-image"
      src="/images/contact-coast.webp"
      alt=""
      :width="2048"
      :height="768"
      fill
      sizes="100vw"
    />
    <div class="contact-shade" aria-hidden="true" />
    <div class="contact-inner">
      <header class="contact-copy">
        <p class="contact-kicker" data-reveal="true">
          <span aria-hidden="true" />{{ messages.kicker }}
        </p>
        <h2
          id="contact-title"
          :aria-label="messages.titleAriaLabel"
          data-reveal="true"
          data-reveal-delay="1"
        >
          {{ messages.title }}<em>{{ messages.accent }}</em>
        </h2>
        <p class="contact-intro" data-reveal="true" data-reveal-delay="2">
          {{ messages.intro }}
        </p>
      </header>
      <ul class="contact-list" :aria-label="messages.optionsLabel">
        <li
          v-for="(link, index) in siteConfig.contactLinks"
          :key="link.label"
          data-reveal="true"
          :data-reveal-delay="String(index + 1)"
        >
          <div class="contact-link">
            <a
              class="contact-link-target"
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${link.label}: ${link.value}`"
            /><span class="contact-link-icon"
              ><PortfolioIcon :name="link.kind" /></span
            ><span class="contact-link-copy"
              ><strong>{{ link.label }}</strong
              ><span class="contact-link-value"
                ><span>{{ link.value }}</span
                ><CopyAddressButton
                  :value="link.value"
                  :copyLabel="messages.copyAddress"
                  :copiedLabel="messages.addressCopied"
                  :failedLabel="messages.copyFailed" /></span></span
            ><PortfolioIcon name="ArrowUpRight" class="contact-link-arrow" />
          </div>
        </li>
      </ul>
      <p class="contact-note" data-reveal="true">{{ messages.note }}</p>
    </div>
  </section>
</template>
