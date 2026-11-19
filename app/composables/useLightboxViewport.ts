import { listenToImageGestures } from '~/lib/lightbox-gestures';
import type { ProjectImage } from '~/types/content';

export function useLightboxViewport(
  surface: Readonly<Ref<HTMLElement | null>>,
  image: Readonly<Ref<ProjectImage>>,
  slide: (step: -1 | 1) => void,
  close: () => void,
) {
  const scale = shallowRef(1);
  const pan = reactive({ x: 0, y: 0 });
  const bounds = shallowRef<DOMRectReadOnly>();
  const maximum = computed(() => {
    if (!bounds.value) return 1;
    const fit = Math.min(
      bounds.value.width / image.value.width,
      bounds.value.height / image.value.height,
      1,
    );
    return 1 / Math.max(0.01, fit);
  });
  const canZoomIn = computed(() => scale.value < maximum.value);
  const isZoomed = computed(() => scale.value > 1);
  const imageStyle = computed(() => ({
    transform: `translate(${pan.x}px,${pan.y}px) scale(${scale.value})`,
  }));

  function panBy(dx: number, dy: number) {
    if (!bounds.value) return;
    const factor = scale.value / maximum.value;
    const limitX = Math.max(
      0,
      (image.value.width * factor - bounds.value.width) / 2,
    );
    const limitY = Math.max(
      0,
      (image.value.height * factor - bounds.value.height) / 2,
    );
    pan.x = Math.max(-limitX, Math.min(limitX, pan.x + dx));
    pan.y = Math.max(-limitY, Math.min(limitY, pan.y + dy));
  }

  function setScale(value: number) {
    scale.value = Math.max(1, Math.min(maximum.value, value));
    if (isZoomed.value) panBy(0, 0);
    else Object.assign(pan, { x: 0, y: 0 });
  }
  const zoomBy = (factor: number) => setScale(scale.value * factor);
  watch(image, () => setScale(1), { flush: 'sync' });

  onMounted(() => {
    const element = surface.value;
    if (!element) return;
    // contentRect excludes the surface padding and matches the available image area.
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      bounds.value = entry.contentRect;
      setScale(scale.value);
    });
    observer.observe(element);
    const stopGestures = listenToImageGestures(element, {
      pinch: zoomBy,
      drag: (dx, dy) => {
        if (isZoomed.value) panBy(dx, dy);
      },
      swipe: (step) => {
        if (!isZoomed.value) slide(step);
      },
      doubleTap: () => setScale(isZoomed.value ? 1 : maximum.value),
      dismiss: close,
    });
    onBeforeUnmount(() => {
      observer.disconnect();
      stopGestures();
    });
  });

  function wheel(event: WheelEvent) {
    if (event.ctrlKey) zoomBy(Math.exp(-event.deltaY / 150));
    else if (isZoomed.value) panBy(-event.deltaX, -event.deltaY);
  }

  return {
    imageStyle,
    isZoomed,
    canZoomIn,
    zoomIn: () => zoomBy(2),
    zoomOut: () => zoomBy(0.5),
    panBy,
    wheel,
  };
}
