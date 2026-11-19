import { initializeScrollReveal } from '~/lib/scroll-reveal';
import { getBrowserBootstrapState } from '~/lib/browser-bootstrap/state';
import { restorePendingLocaleScroll } from '~/lib/browser-bootstrap/locale-scroll';

export function usePageReveal() {
  let cleanup: (() => void) | undefined;
  onMounted(() => {
    restorePendingLocaleScroll();
    const bootstrap = getBrowserBootstrapState();
    cleanup = bootstrap.revealCleanup ?? initializeScrollReveal();
    bootstrap.revealCleanup = cleanup;
  });
  onBeforeUnmount(() => {
    const bootstrap = getBrowserBootstrapState();
    cleanup?.();
    if (bootstrap.revealCleanup === cleanup) delete bootstrap.revealCleanup;
  });
}
