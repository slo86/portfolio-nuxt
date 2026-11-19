<script setup lang="ts">
import { lockDrawerScroll } from '~/lib/drawer-scroll';
import type { NavigationItem } from '~/lib/navigation';

const { open, items } = defineProps<{
  open: boolean;
  items: readonly NavigationItem[];
}>();
const emit = defineEmits<{ close: [restoreFocus: boolean] }>();
const { messages, homeHref } = usePortfolioLocale();
const drawer = useTemplateRef<HTMLElement>('drawer');

watch(
  () => open,
  (isOpen, _, onCleanup) => {
    const panel = drawer.value;
    if (!isOpen || !panel) return;
    const unlock = lockDrawerScroll(panel);
    const background = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.site-header, #main-content, .site-footer, .skip-link',
      ),
      (element) => ({ element, inert: element.inert }),
    );
    for (const { element } of background) element.inert = true;

    const controls = panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    first?.focus({ preventScroll: true });
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        emit('close', true);
      }
      if (event.key !== 'Tab' || !first || !last) return;
      const active = document.activeElement;
      if (!panel.contains(active) || (!event.shiftKey && active === last)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    onCleanup(() => {
      document.removeEventListener('keydown', handleKey);
      for (const { element, inert } of background) element.inert = inert;
      unlock();
    });
  },
  { flush: 'post' },
);
</script>

<template>
  <div
    class="mobile-menu-layer"
    :data-open="open"
    data-lenis-prevent
    :aria-hidden="!open"
    :inert="!open"
  >
    <button
      type="button"
      class="mobile-menu-backdrop"
      :aria-label="messages.header.closeMenu"
      @click="emit('close', true)"
    />
    <div
      ref="drawer"
      id="mobile-menu"
      class="mobile-menu-drawer"
      role="dialog"
      aria-modal="true"
      :aria-label="messages.header.menu"
    >
      <div class="mobile-menu-top">
        <span>{{ messages.header.navigation }}</span>
        <button
          type="button"
          class="mobile-menu-close"
          :aria-label="messages.header.closeMenu"
          @click="emit('close', true)"
        >
          <PortfolioIcon name="CloseIcon" />
        </button>
      </div>
      <nav :aria-label="messages.header.mobileNavigation" class="mobile-nav">
        <NuxtLink
          v-for="(item, index) in items"
          :key="item.href"
          :to="item.href"
          @click="emit('close', false)"
        >
          <span aria-hidden="true">0{{ index + 1 }}</span
          >{{ item.label }}
        </NuxtLink>
      </nav>
      <LanguageSwitcher class="mobile-language-switcher" />
      <NuxtLink
        class="mobile-menu-cta"
        :to="`${homeHref}#contact`"
        @click="emit('close', false)"
      >
        {{ messages.header.letsTalk }}
        <PortfolioIcon name="ArrowRight" width="22" height="22" />
      </NuxtLink>
    </div>
  </div>
</template>
