<script setup lang="ts">
import { siteConfig } from '~/content/site';
import {
  initializeHeaderScroll,
  type HeaderScrollController,
} from '~/lib/browser-bootstrap/header-scroll';
import { getBrowserBootstrapState } from '~/lib/browser-bootstrap/state';
import { getUnlocalizedPath } from '~/lib/locales';
import { getNavigationItems } from '~/lib/navigation';

const route = useRoute();
const { messages, homeHref } = usePortfolioLocale();
const headerMessages = computed(() => messages.value.header);
const path = computed(() => getUnlocalizedPath(route.path));
const navigationItems = computed(() =>
  getNavigationItems(homeHref.value, headerMessages.value.links),
);
const header = useTemplateRef<HTMLElement>('header');
const menuButton = useTemplateRef<HTMLButtonElement>('menuButton');
const isMenuOpen = shallowRef(false);
let controller: HeaderScrollController | undefined;

function openMenu() {
  controller?.show();
  controller?.setMenuOpen(true);
  isMenuOpen.value = true;
}

function closeMenu(restoreFocus = false) {
  controller?.setMenuOpen(false);
  isMenuOpen.value = false;
  if (restoreFocus)
    nextTick(() => menuButton.value?.focus({ preventScroll: true }));
}

onMounted(() => {
  const bootstrap = getBrowserBootstrapState();
  controller = bootstrap.header ??= initializeHeaderScroll(header.value!);
  const desktop = matchMedia('(min-width: 1200px)');
  const closeOnDesktop = () => {
    if (desktop.matches) closeMenu();
  };
  desktop.addEventListener('change', closeOnDesktop);

  watch(
    () => route.path,
    (next, previous, onCleanup) => {
      closeMenu();
      if (
        getUnlocalizedPath(next) === getUnlocalizedPath(previous) ||
        bootstrap.restoringScroll ||
        bootstrap.pendingLocaleScroll
      )
        return;
      const frame = requestAnimationFrame(() =>
        controller?.resetForNavigation(),
      );
      onCleanup(() => cancelAnimationFrame(frame));
    },
    { flush: 'post' },
  );

  onBeforeUnmount(() => {
    desktop.removeEventListener('change', closeOnDesktop);
    controller?.destroy();
    delete bootstrap.header;
  });
});
</script>

<template>
  <header
    ref="header"
    class="site-header"
    :class="{
      'site-header--home': path === '/',
      'site-header--project': path.startsWith('/projects/'),
    }"
  >
    <div class="site-container header-inner">
      <NuxtLink
        :to="`${homeHref}#home`"
        class="wordmark"
        :aria-label="headerMessages.homeAriaLabel"
      >
        <span class="wordmark-symbol" aria-hidden="true">O.</span>
        <span class="wordmark-text"
          ><strong>{{ siteConfig.name }}</strong
          ><span>{{ headerMessages.tagline }}</span></span
        >
      </NuxtLink>
      <nav :aria-label="headerMessages.mainNavigation" class="main-nav">
        <NuxtLink
          v-for="item in navigationItems"
          :key="item.href"
          :to="item.href"
          >{{ item.label }}</NuxtLink
        >
      </nav>
      <LanguageSwitcher class="header-language-switcher" />
      <NuxtLink class="header-cta" :to="`${homeHref}#contact`">
        {{ headerMessages.letsTalk }}
        <PortfolioIcon name="ArrowRight" width="17" height="17" />
      </NuxtLink>
      <button
        ref="menuButton"
        type="button"
        class="mobile-menu-toggle"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-menu"
        :aria-label="headerMessages.openMenu"
        @click="openMenu"
      >
        <PortfolioIcon name="MenuIcon" /><span>{{ headerMessages.menu }}</span>
      </button>
    </div>
  </header>
  <MobileMenuDrawer
    :open="isMenuOpen"
    :items="navigationItems"
    @close="closeMenu"
  />
</template>
