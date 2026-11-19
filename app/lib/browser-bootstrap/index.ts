import { initializeScrollReveal } from '../scroll-reveal';
import { initializeHeaderScroll } from './header-scroll';
import { restoreLocaleScroll } from './locale-scroll';
import { initializeReloadScroll } from './reload-scroll';
import { getBrowserBootstrapState } from './state';

restoreLocaleScroll();
initializeReloadScroll();
const bootstrap = getBrowserBootstrapState();

const start = () => {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (header && !bootstrap.header)
    bootstrap.header = initializeHeaderScroll(header);
  if (!bootstrap.revealCleanup)
    bootstrap.revealCleanup = initializeScrollReveal();
};

// A deferred bundle can arrive before or after Vue hydration. Share active controllers
// in either order, without restarting visible CSS animations.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else start();
