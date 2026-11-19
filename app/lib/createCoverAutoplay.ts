import Autoplay from 'embla-carousel-autoplay';
import type { ProjectCoverAutoplay } from '@/types/content';

// Hover/focus are temporary pauses, even when a gesture or navigation permanently
// stops autoplay. Keep that distinction across Embla's resize/media-query reInit.
export function createCoverAutoplay(options: ProjectCoverAutoplay) {
  const getRoot = (root: HTMLElement) =>
    root.closest<HTMLElement>('.case-hero') ?? root;
  const plugin = Autoplay({
    delay: options.delay,
    stopOnInteraction: options.disableOnInteraction ?? false,
    stopOnMouseEnter: options.pauseOnMouseEnter ?? true,
    stopOnFocusIn: false,
    playOnInit: false,
    rootNode: getRoot,
    breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } },
  });
  let stoppedByInteraction = false;
  let cleanup = () => {};
  let onNavigation = () => {};

  return {
    ...plugin,
    onNavigation: () => onNavigation(),
    init: ((api, optionsHandler) => {
      plugin.init(api, optionsHandler);
      if (api.scrollSnapList().length <= 1) return;

      const root = getRoot(api.rootNode());
      let active = true;
      let pointerDown = false;
      const sync = () => {
        if (!active) return;
        const hovered =
          (options.pauseOnMouseEnter ?? true) &&
          window.matchMedia('(any-hover: hover)').matches &&
          root.matches(':hover');
        const focused = root.contains(document.activeElement);
        if (
          stoppedByInteraction ||
          pointerDown ||
          hovered ||
          focused ||
          document.hidden
        ) {
          plugin.stop();
        } else {
          plugin.play();
        }
      };
      const interact = () => {
        if (options.disableOnInteraction) stoppedByInteraction = true;
        sync();
      };
      const onPointerDown = () => {
        pointerDown = true;
        interact();
      };
      const onPointerUp = () => {
        pointerDown = false;
        sync();
      };
      const onFocusOut = (event: FocusEvent) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !root.contains(event.relatedTarget)
        ) {
          // activeElement still points at the old control during focusout.
          queueMicrotask(sync);
        }
      };

      onNavigation = interact;
      api.on('pointerDown', onPointerDown).on('pointerUp', onPointerUp);
      root.addEventListener('mouseenter', sync);
      root.addEventListener('mouseleave', sync);
      root.addEventListener('focusin', sync);
      root.addEventListener('focusout', onFocusOut);
      document.addEventListener('visibilitychange', sync);
      sync();

      cleanup = () => {
        active = false;
        onNavigation = () => {};
        api.off('pointerDown', onPointerDown).off('pointerUp', onPointerUp);
        root.removeEventListener('mouseenter', sync);
        root.removeEventListener('mouseleave', sync);
        root.removeEventListener('focusin', sync);
        root.removeEventListener('focusout', onFocusOut);
        document.removeEventListener('visibilitychange', sync);
      };
    }) satisfies typeof plugin.init,
    destroy: () => {
      cleanup();
      plugin.destroy();
    },
  };
}
