import type { EmblaCarouselType } from 'embla-carousel';
type CarouselRef = Ref<EmblaCarouselType | undefined>;
export function useCaseCarousel(
  carousel: CarouselRef,
  onNavigate?: () => void,
) {
  const selectedIndex = shallowRef(0);
  const canScrollPrev = shallowRef(false);
  const canScrollNext = shallowRef(false);
  watch(
    carousel,
    (api, _, onCleanup) => {
      if (!api) return;
      const update = () => {
        selectedIndex.value = api.selectedScrollSnap();
        canScrollPrev.value = api.canScrollPrev();
        canScrollNext.value = api.canScrollNext();
      };
      update();
      api.on('select', update).on('reInit', update);
      onCleanup(() => {
        api.off('select', update).off('reInit', update);
      });
    },
    { immediate: true },
  );
  function navigate(direction: 'previous' | 'next') {
    onNavigate?.();
    if (direction === 'previous') carousel.value?.scrollPrev();
    else carousel.value?.scrollNext();
  }
  const handleKeyDown = (event: KeyboardEvent) => {
    const api = carousel.value;

    if (
      !api ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key) ||
      Array.from(
        document.querySelectorAll<HTMLElement>(
          '[aria-modal="true"], dialog[open]',
        ),
      ).some(
        (modal) =>
          !modal.closest('[inert], [hidden], [aria-hidden="true"]') &&
          modal.checkVisibility(),
      )
    ) {
      return;
    }

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest(
          'input, textarea, select, [role="slider"], [role="textbox"]',
        ))
    ) {
      return;
    }

    const bounds = api.rootNode().getBoundingClientRect();
    if (
      bounds.width === 0 ||
      bounds.height === 0 ||
      bounds.bottom <= 0 ||
      bounds.top >= window.innerHeight ||
      bounds.right <= 0 ||
      bounds.left >= window.innerWidth
    ) {
      return;
    }

    event.preventDefault();
    navigate(
      event.key === 'ArrowLeft' || event.key === 'PageUp' ? 'previous' : 'next',
    );
  };
  onMounted(() => document.addEventListener('keydown', handleKeyDown));
  onBeforeUnmount(() => document.removeEventListener('keydown', handleKeyDown));
  return { selectedIndex, canScrollPrev, canScrollNext, navigate };
}
export function useShortSwipeSnap(carousel: CarouselRef) {
  watch(
    carousel,
    (api, _, onCleanup) => {
      if (!api) return;
      const root = api.rootNode();
      let gesture: {
        x: number;
        y: number;
        dx: number;
        dy: number;
        index: number;
      } | null = null;

      const start = (event: PointerEvent) => {
        if (!event.isPrimary || event.button !== 0) return;
        gesture = {
          x: event.clientX,
          y: event.clientY,
          dx: 0,
          dy: 0,
          index: api.selectedScrollSnap(),
        };
      };
      const move = (event: PointerEvent) => {
        if (!gesture || !event.isPrimary) return;
        gesture.dx = event.clientX - gesture.x;
        gesture.dy = event.clientY - gesture.y;
      };
      const cancel = () => {
        gesture = null;
      };
      const finish = () => {
        if (!gesture) return;
        const { dx, dy, index } = gesture;
        gesture = null;
        // Embla's velocity threshold grows with viewport width. Preserve short,
        // deliberate swipes even when its default physics would snap back.
        if (
          Math.abs(dx) >= 40 &&
          Math.abs(dx) > Math.abs(dy) &&
          api.selectedScrollSnap() === index
        ) {
          api.scrollTo(index + (dx < 0 ? 1 : -1));
        }
      };

      root.addEventListener('pointerdown', start);
      document.addEventListener('pointermove', move);
      document.addEventListener('pointercancel', cancel);
      api.on('pointerUp', finish).on('reInit', cancel);
      onCleanup(() => {
        root.removeEventListener('pointerdown', start);
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointercancel', cancel);
        api.off('pointerUp', finish).off('reInit', cancel);
      });
    },
    { immediate: true },
  );
}
