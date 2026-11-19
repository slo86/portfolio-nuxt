import { getBrowserBootstrapState } from './state';

export interface HeaderScrollState {
  hidden: boolean;
  scrolled: boolean;
  offset: number;
}

interface HeaderPresentation extends HeaderScrollState {
  immediate: boolean;
}

/** Pure scroll state machine, shared before and after hydration. */
export function createHeaderScrollTracker(
  initialY: number,
  height: number,
  restored?: HeaderScrollState,
) {
  let anchorY = Math.max(0, initialY);
  let lastY = anchorY;
  let direction = 0;
  let initialDeparture = restored ? !restored.scrolled : initialY < height;
  let state: HeaderPresentation = {
    ...(restored ?? {
      hidden: initialY >= height,
      scrolled: initialY >= height,
      offset: Math.min(Math.max(0, initialY), height),
    }),
    immediate: true,
  };

  return {
    getState: () => state,
    show(scrollY: number) {
      anchorY = lastY = Math.max(0, scrollY);
      direction = 0;
      initialDeparture = lastY === 0;
      state = {
        hidden: false,
        scrolled: lastY > 0,
        offset: 0,
        immediate: false,
      };
      return state;
    },
    update(scrollY: number, headerHeight: number, paused = false) {
      const currentY = Math.max(0, scrollY);
      if (paused) {
        anchorY = lastY = currentY;
        direction = 0;
        return state;
      }
      const delta = currentY - lastY;
      if (delta !== 0 && Math.sign(delta) !== direction) {
        anchorY = lastY;
        direction = Math.sign(delta);
      }
      lastY = currentY;

      if (currentY === 0) {
        initialDeparture = true;
        anchorY = 0;
        state = { hidden: false, scrolled: false, offset: 0, immediate: true };
      } else if (initialDeparture && currentY < headerHeight) {
        state = {
          hidden: false,
          scrolled: false,
          offset: currentY,
          immediate: true,
        };
      } else if (initialDeparture) {
        initialDeparture = false;
        anchorY = currentY;
        state = {
          hidden: true,
          scrolled: true,
          offset: headerHeight,
          immediate: true,
        };
      } else if (Math.abs(currentY - anchorY) >= 8) {
        const hidden = currentY > anchorY;
        anchorY = currentY;
        state = {
          hidden,
          scrolled: true,
          offset: hidden ? headerHeight : 0,
          immediate: false,
        };
      } else if (state.hidden && state.offset !== headerHeight) {
        state = { ...state, offset: headerHeight, immediate: true };
      }
      return state;
    },
  };
}

export interface HeaderScrollController {
  show: () => void;
  resetForNavigation: () => void;
  restore: (state: HeaderScrollState) => void;
  setMenuOpen: (open: boolean) => void;
  destroy: () => void;
}

export function initializeHeaderScroll(
  header: HTMLElement,
): HeaderScrollController {
  const bootstrap = getBrowserBootstrapState();
  let tracker = createHeaderScrollTracker(
    window.scrollY,
    header.offsetHeight,
    bootstrap.restoredHeader,
  );
  let frame = 0;
  let menuOpen = false;

  const apply = ({
    hidden,
    scrolled,
    offset,
    immediate,
  }: HeaderPresentation) => {
    header.style.setProperty('--header-translate-y', `${-offset}px`);
    header.style.setProperty(
      '--header-transition-duration',
      immediate ? '0ms' : '320ms',
    );
    header.classList.toggle('site-header--hidden', hidden);
    header.classList.toggle('site-header--scrolled', scrolled);
  };
  const update = () => {
    frame = 0;
    if (!bootstrap.restoringScroll) delete bootstrap.restoredHeader;
    apply(
      tracker.update(
        window.scrollY,
        header.offsetHeight,
        menuOpen || bootstrap.restoringScroll,
      ),
    );
  };
  const schedule = () => {
    // Capture the pause when the event arrives. The restoration flag can be
    // cleared before our next animation frame, making a programmatic jump
    // look like user input unless we synchronize the scroll baseline now.
    if (menuOpen || bootstrap.restoringScroll) {
      tracker.update(window.scrollY, header.offsetHeight, true);
      window.cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  apply(tracker.getState());
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  return {
    show: () => apply(tracker.show(window.scrollY)),
    restore: (state) => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      tracker = createHeaderScrollTracker(
        window.scrollY,
        header.offsetHeight,
        state,
      );
      apply(tracker.getState());
    },
    resetForNavigation: () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      delete bootstrap.restoredHeader;
      tracker = createHeaderScrollTracker(window.scrollY, header.offsetHeight);
      apply(tracker.getState());
    },
    setMenuOpen: (open) => {
      menuOpen = open;
    },
    destroy: () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    },
  };
}
