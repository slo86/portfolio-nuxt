import { restoreDocumentScroll } from './document-scroll';
import {
  captureScrollPosition,
  parseScrollPosition,
  type DocumentScrollPosition,
} from './scroll-position';
import { getBrowserBootstrapState } from './state';

const reloadScrollStorageKey = 'portfolio:reload-scroll-position';

interface HistoryScrollPosition {
  pathname: string;
  search: string;
  x: number;
  y: number;
}

export function readHistoryScrollPosition(): HistoryScrollPosition | null {
  const saved = history.state?.portfolioScroll as
    Partial<HistoryScrollPosition> | undefined;
  if (
    saved?.pathname !== location.pathname ||
    saved.search !== location.search ||
    typeof saved.x !== 'number' ||
    typeof saved.y !== 'number' ||
    !Number.isFinite(saved.x) ||
    !Number.isFinite(saved.y) ||
    saved.x < 0 ||
    saved.y < 0
  )
    return null;
  return {
    pathname: saved.pathname,
    search: saved.search,
    x: saved.x,
    y: saved.y,
  };
}

export function saveHistoryScrollPosition(): void {
  try {
    history.replaceState(
      {
        ...history.state,
        portfolioScroll: {
          pathname: location.pathname,
          search: location.search,
          x: Math.max(0, window.scrollX),
          y: Math.max(0, window.scrollY),
        } satisfies HistoryScrollPosition,
      },
      '',
      location.href,
    );
  } catch {
    // Native restoration remains available if the document is no longer active.
  }
}

export function initializeReloadScroll(): void {
  const bootstrap = getBrowserBootstrapState();
  if (bootstrap.reloadScrollInitialized) return;
  bootstrap.reloadScrollInitialized = true;
  window.addEventListener('pagehide', () => {
    saveHistoryScrollPosition();
    const position = captureScrollPosition(location);
    try {
      sessionStorage.setItem(reloadScrollStorageKey, JSON.stringify(position));
    } catch {
      // Storage can be blocked; native scroll restoration still works.
    }
  });

  let position: DocumentScrollPosition | null = null;
  try {
    position = parseScrollPosition(
      sessionStorage.getItem(reloadScrollStorageKey),
      location.pathname,
      location.search,
    );
    sessionStorage.removeItem(reloadScrollStorageKey);
  } catch {
    // A reload must remain readable when storage is unavailable.
  }

  const navigation = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;
  if (
    navigation?.type !== 'reload' ||
    !position ||
    position.hash !== location.hash
  )
    return;

  // Consume this entry so delayed hydration cannot replay the old position
  // after the visitor has already scrolled. Outgoing navigation saves it again.
  const state = { ...history.state };
  delete state.portfolioScroll;
  history.replaceState(state, '', location.href);
  if (bootstrap.restoringScroll) return;

  restoreDocumentScroll(position, { deferNativeRestoration: true });
}
