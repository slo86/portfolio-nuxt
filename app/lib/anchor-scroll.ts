import type Lenis from 'lenis';
import {
  readHistoryScrollPosition,
  saveHistoryScrollPosition,
} from './browser-bootstrap/reload-scroll';
import { getHashTarget, getNavigationAnchor } from './navigation';

export const mobileInputQuery =
  '(max-width: 767px), (pointer: coarse), (hover: none)';

// Only browser event handlers create a scroll session; SSR never mutates it.
let activeScroll: symbol | undefined;

export const anchorScrollEndEvent = 'portfolio:anchor-scroll-end';

export function isAnchorScrollActive(): boolean {
  return activeScroll !== undefined;
}

/** Keep scrollspy from replacing the chosen fragment during an anchor scroll. */
function beginAnchorScroll(): () => void {
  const scroll = Symbol();
  activeScroll = scroll;

  return () => {
    if (activeScroll !== scroll) return;
    activeScroll = undefined;
    window.dispatchEvent(new Event(anchorScrollEndEvent));
  };
}

function focusAnchorTarget(target: HTMLElement) {
  // Custom scrolling must preserve the keyboard behavior of native anchors.
  const temporaryTabIndex = !target.hasAttribute('tabindex');
  if (temporaryTabIndex) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (temporaryTabIndex) {
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), {
      once: true,
    });
  }
}

export function installAnchorNavigation(
  getLenis: () => Lenis | undefined,
  reducedMotion: MediaQueryList,
) {
  let isDisposed = false;
  let cancelHashScroll: (() => void) | undefined;
  const handleHashClick = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    const anchor = getNavigationAnchor(event);
    if (!anchor || anchor.matches('.skip-link')) return;

    const destination = new URL(anchor.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      destination.pathname !== window.location.pathname ||
      destination.search !== window.location.search ||
      destination.hash.length <= 1
    ) {
      return;
    }

    const target = getHashTarget(destination.hash);
    if (!target) return;

    event.preventDefault();

    cancelHashScroll?.();
    const endAnchorScroll = beginAnchorScroll();
    const listeners = new AbortController();
    const { signal } = listeners;
    let hashScrollFrame = 0;
    let hashScrollTimer = 0;
    let isActive = true;

    const finishScroll = () => {
      if (!isActive) return false;
      isActive = false;
      window.clearTimeout(hashScrollTimer);
      window.cancelAnimationFrame(hashScrollFrame);
      hashScrollFrame = 0;
      listeners.abort();
      cancelHashScroll = undefined;
      endAnchorScroll();
      return true;
    };

    const interruptScroll = (event?: Event) => {
      if (!isActive) return;
      const restoredPosition =
        event?.type === 'popstate' ? readHistoryScrollPosition() : null;
      if (restoredPosition && !isDisposed) {
        window.clearTimeout(hashScrollTimer);
        window.cancelAnimationFrame(hashScrollFrame);
        const restorePosition = () => {
          getLenis()?.scrollTo(restoredPosition.y, { immediate: true });
          window.scrollTo({
            left: restoredPosition.x,
            top: restoredPosition.y,
            behavior: 'instant',
          });
        };
        restorePosition();
        // Native smooth scrolling can paint one more frame after Back.
        // Keep scrollspy paused until that frame and restore the exact entry.
        hashScrollFrame = window.requestAnimationFrame(() => {
          restorePosition();
          finishScroll();
        });
        return;
      }
      if (!finishScroll() || isDisposed) return;
      // Stop at the current position before the user's next scroll input.
      getLenis()?.scrollTo(window.scrollY, { immediate: true });
      window.scrollTo({
        left: window.scrollX,
        top: window.scrollY,
        behavior: 'instant',
      });
    };
    const handleScrollKey = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable]')
      )
        return;
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'PageUp',
          'PageDown',
          'Home',
          'End',
          ' ',
          'Tab',
          'Escape',
        ].includes(event.key)
      ) {
        interruptScroll();
      }
    };
    cancelHashScroll = interruptScroll;
    window.addEventListener('wheel', interruptScroll, {
      passive: true,
      capture: true,
      signal,
    });
    window.addEventListener('pointerdown', interruptScroll, {
      passive: true,
      capture: true,
      signal,
    });
    window.addEventListener('keydown', handleScrollKey, {
      capture: true,
      signal,
    });
    window.addEventListener('popstate', interruptScroll, {
      capture: true,
      signal,
    });

    const completeScroll = () => {
      if (
        !finishScroll() ||
        isDisposed ||
        window.location.pathname !== destination.pathname
      )
        return;
      focusAnchorTarget(target);
    };

    hashScrollTimer = window.setTimeout(
      () => {
        if (window.location.hash !== destination.hash) {
          // Wait until the mobile drawer has restored the viewport before
          // saving the source entry for Back, then publish only the target.
          saveHistoryScrollPosition();
          const state = { ...window.history.state };
          delete state.portfolioScroll;
          window.history.pushState(state, '', destination);
        }

        const lenis = getLenis();
        if (lenis && !reducedMotion.matches) {
          lenis.scrollTo(target, { onComplete: completeScroll });
          return;
        }

        target.scrollIntoView({
          behavior: reducedMotion.matches ? 'auto' : 'smooth',
          block: 'start',
        });

        if (reducedMotion.matches) {
          completeScroll();
          return;
        }

        const destinationY = Math.max(
          0,
          Math.min(
            document.documentElement.scrollHeight - window.innerHeight,
            target.getBoundingClientRect().top + window.scrollY,
          ),
        );
        const startedAt = window.performance.now();
        const finishNativeScroll = () => {
          if (Math.abs(window.scrollY - destinationY) <= 1) {
            hashScrollFrame = 0;
            completeScroll();
            return;
          }
          if (window.performance.now() - startedAt >= 2000) {
            interruptScroll();
            return;
          }

          hashScrollFrame = window.requestAnimationFrame(finishNativeScroll);
        };

        hashScrollFrame = window.requestAnimationFrame(finishNativeScroll);
      },
      anchor.closest('.mobile-menu-layer') ? 50 : 0,
    );
  };

  document.addEventListener('click', handleHashClick, true);
  return {
    interrupt: () => cancelHashScroll?.(),
    destroy() {
      isDisposed = true;
      cancelHashScroll?.();
      document.removeEventListener('click', handleHashClick, true);
    },
  };
}
