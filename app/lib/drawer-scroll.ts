const scrollKeys = new Set([
  'ArrowDown',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
  ' ',
]);

/** Keep the page at its current width and position while the drawer can scroll. */
export function lockDrawerScroll(drawer: HTMLElement) {
  const root = document.documentElement;
  const body = document.body;
  const { scrollX, scrollY } = window;
  const minHeight = root.style.minHeight;
  const { position, top, right, left, width } = body.style;
  const previousLock = body.dataset.scrollLocked;
  const bodyWidth = body.getBoundingClientRect().width;

  root.style.minHeight = `${root.scrollHeight}px`;
  Object.assign(body.style, {
    position: 'fixed',
    top: `${-scrollY}px`,
    left: `${-scrollX}px`,
    right: 'auto',
    width: `${bodyWidth}px`,
  });
  body.dataset.scrollLocked = 'true';

  const restorePosition = () => {
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    }
  };
  const preventOutsideScroll = (event: Event) => {
    if (!(event.target instanceof Node) || !drawer.contains(event.target))
      event.preventDefault();
  };
  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener('scroll', restorePosition, { passive: true, signal });
  window.addEventListener('touchmove', preventOutsideScroll, {
    passive: false,
    signal,
  });
  window.addEventListener('wheel', preventOutsideScroll, {
    passive: false,
    signal,
  });
  document.addEventListener(
    'keydown',
    (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.matches('input, textarea, select') ||
          (event.key === ' ' && target instanceof HTMLButtonElement))
      )
        return;
      if (scrollKeys.has(event.key)) preventOutsideScroll(event);
    },
    { signal },
  );

  return () => {
    listeners.abort();
    root.style.minHeight = minHeight;
    Object.assign(body.style, { position, top, right, left, width });
    if (previousLock === undefined) delete body.dataset.scrollLocked;
    else body.dataset.scrollLocked = previousLock;
    restorePosition();
  };
}
