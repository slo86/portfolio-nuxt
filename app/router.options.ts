import type { RouterConfig } from 'nuxt/schema';
import { getBrowserBootstrapState } from './lib/browser-bootstrap/state';
import { readHistoryScrollPosition } from './lib/browser-bootstrap/reload-scroll';
import { getUnlocalizedPath } from './lib/locales';

export default {
  async scrollBehavior(to, from, savedPosition) {
    const bootstrap = getBrowserBootstrapState();
    if (
      !from.matched.length ||
      bootstrap.restoringScroll ||
      bootstrap.pendingLocaleScroll
    )
      return false;
    if (to.path !== from.path) {
      if (getUnlocalizedPath(to.path) === getUnlocalizedPath(from.path))
        return false;

      // Nuxt keeps the outgoing page visible while the next page's async setup runs.
      await new Promise<void>((resolve) => {
        useNuxtApp().hooks.hookOnce('page:finish', () => resolve());
      });
    }
    const position = readHistoryScrollPosition();
    if (savedPosition && position)
      return { top: position.y, left: position.x, behavior: 'instant' };
    if (savedPosition) return savedPosition;
    const anchor = to.hash && document.getElementById(to.hash.slice(1));
    if (anchor) return { el: anchor, behavior: 'instant' };
    return { top: 0, left: 0, behavior: 'instant' };
  },
} satisfies RouterConfig;
