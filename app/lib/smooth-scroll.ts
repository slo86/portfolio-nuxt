import type Lenis from 'lenis';
import { installAnchorNavigation, mobileInputQuery } from './anchor-scroll';
import {
  restoreLocaleScroll,
  restorePendingLocaleScroll,
} from './browser-bootstrap/locale-scroll';
import { getBrowserBootstrapState } from './browser-bootstrap/state';
import { initializeReloadScroll } from './browser-bootstrap/reload-scroll';

export function installSmoothScroll() {
  // Soft navigation restores synchronously, without hiding the document.
  // Storage is the fallback for a full load when the early script failed.
  if (!restorePendingLocaleScroll()) restoreLocaleScroll();
  initializeReloadScroll();

  const bootstrap = getBrowserBootstrapState();
  // The router initializes history during hydration. Restore the fragment
  // afterwards as well, so it cannot overwrite the pre-hydration restoration.
  const restoreHashFrame = window.requestAnimationFrame(() => {
    const hash = bootstrap.restoredHash;
    if (hash) {
      const url = new URL(window.location.href);
      url.hash = hash;
      window.history.replaceState(window.history.state, '', url);
    }
    delete bootstrap.restoredHash;
  });
  let isDisposed = false;
  let isLoading = false;
  let lenis: Lenis | undefined;
  const mobileInput = window.matchMedia(mobileInputQuery);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const anchors = installAnchorNavigation(() => lenis, reducedMotion);

  const syncLenis = () => {
    if (mobileInput.matches || reducedMotion.matches) {
      anchors.interrupt();
      lenis?.destroy();
      lenis = undefined;
      return;
    }

    if (lenis || isLoading) return;

    isLoading = true;
    void import('lenis')
      .then(({ default: Lenis }) => {
        isLoading = false;
        if (isDisposed || mobileInput.matches || reducedMotion.matches) return;

        lenis = new Lenis({
          autoRaf: true,
          lerp: 0.16,
          stopInertiaOnNavigate: true,
        });
      })
      .catch(() => {
        // Native scrolling remains available if the optional enhancement fails.
        isLoading = false;
      });
  };

  syncLenis();
  mobileInput.addEventListener('change', syncLenis);
  reducedMotion.addEventListener('change', syncLenis);

  return () => {
    window.cancelAnimationFrame(restoreHashFrame);
    isDisposed = true;
    anchors.destroy();
    mobileInput.removeEventListener('change', syncLenis);
    reducedMotion.removeEventListener('change', syncLenis);
    lenis?.destroy();
  };
}
