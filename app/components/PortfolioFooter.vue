<script setup lang="ts">
import { siteConfig } from '~/content/site';
import { getNavigationItems } from '~/lib/navigation';

const { messages, homeHref } = usePortfolioLocale();
const navigationItems = computed(() =>
  getNavigationItems(homeHref.value, messages.value.header.links, [
    'home',
    'work',
    'about',
  ]),
);
const year = useState('copyright-year', () => new Date().getUTCFullYear());
</script>

<template>
  <footer class="site-footer">
    <div class="site-container footer-inner">
      <p>
        © {{ year }} {{ siteConfig.name }}<span class="footer-divider">/</span
        >{{ messages.footer.madeWithIntention }}
      </p>
      <nav class="footer-navigation" :aria-label="messages.header.navigation">
        <NuxtLink
          v-for="item in navigationItems"
          :key="item.href"
          :to="item.href"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <div class="footer-actions">
        <LanguageSwitcher class="footer-language-switcher" />
        <NuxtLink to="#top"
          >{{ messages.footer.backToTop
          }}<PortfolioIcon name="ArrowUpRight" width="14" height="14"
        /></NuxtLink>
      </div>
    </div>
  </footer>
</template>
