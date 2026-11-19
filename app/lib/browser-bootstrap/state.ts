import type {
  HeaderScrollController,
  HeaderScrollState,
} from './header-scroll';
import type { DocumentScrollPosition } from './scroll-position';

interface BrowserBootstrapState {
  header?: HeaderScrollController;
  revealCleanup?: () => void;
  restoredHeader?: HeaderScrollState;
  restoredHash?: string;
  restoringScroll?: boolean;
  reloadScrollInitialized?: boolean;
  pendingLocaleScroll?: DocumentScrollPosition;
}

/** The only handoff between the early browser script and hydrated components. */
export function getBrowserBootstrapState(): BrowserBootstrapState {
  const browserWindow = window as Window & {
    __portfolioBootstrap?: BrowserBootstrapState;
  };
  return (browserWindow.__portfolioBootstrap ??= {});
}
