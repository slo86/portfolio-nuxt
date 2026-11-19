import { localeSwitchScrollStorageKey } from '../locales';
import { restoreDocumentScroll } from './document-scroll';
import {
  applyScrollPosition,
  captureScrollPosition,
  parseScrollPosition,
  type DocumentScrollPosition,
} from './scroll-position';
import { getBrowserBootstrapState } from './state';

export function saveLocaleScroll(destination: URL, trigger: HTMLElement) {
  const position = captureScrollPosition(destination, trigger);
  getBrowserBootstrapState().pendingLocaleScroll = position;
  try {
    sessionStorage.setItem(
      localeSwitchScrollStorageKey,
      JSON.stringify(position),
    );
  } catch {
    // In-memory restoration also works when session storage is unavailable.
  }
}

/** Runs during the new route's mount, before the browser paints it. */
export function restorePendingLocaleScroll(): boolean {
  const bootstrap = getBrowserBootstrapState();
  const position = bootstrap.pendingLocaleScroll;
  if (!position) return false;
  delete bootstrap.pendingLocaleScroll;
  if (
    position.pathname !== location.pathname ||
    position.search !== location.search
  )
    return false;

  bootstrap.restoringScroll = true;
  if (position.header) bootstrap.restoredHeader = position.header;
  applyScrollPosition(position);
  if (position.header) bootstrap.header?.restore(position.header);
  try {
    sessionStorage.removeItem(localeSwitchScrollStorageKey);
  } catch {
    // Soft navigation does not depend on storage being available.
  }
  window.requestAnimationFrame(() => {
    bootstrap.restoringScroll = false;
  });
  return true;
}

export function restoreLocaleScroll(): void {
  let saved: DocumentScrollPosition | null;
  try {
    saved = parseScrollPosition(
      sessionStorage.getItem(localeSwitchScrollStorageKey),
      location.pathname,
      location.search,
    );
    if (!saved) return;
    sessionStorage.removeItem(localeSwitchScrollStorageKey);
  } catch {
    return;
  }

  restoreDocumentScroll(saved);
}
