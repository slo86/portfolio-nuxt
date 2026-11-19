import { restoreLocaleScroll } from './locale-scroll';
import { initializeReloadScroll } from './reload-scroll';

// Prepare restoration before the body can paint, independently of enhancements.
restoreLocaleScroll();
initializeReloadScroll();
