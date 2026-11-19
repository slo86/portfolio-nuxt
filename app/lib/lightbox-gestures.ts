interface Point {
  x: number;
  y: number;
}

interface ImageGestures {
  pinch: (factor: number) => void;
  drag: (dx: number, dy: number) => void;
  swipe: (step: -1 | 1) => void;
  doubleTap: () => void;
  dismiss: () => void;
}

/** Track one gesture per surface, including the transition from one to two pointers. */
export function listenToImageGestures(
  surface: HTMLElement,
  gestures: ImageGestures,
) {
  const pointers = new Map<number, Point>();
  let origin: Point | undefined;
  let moved = false;
  let lastTap = 0;

  function distance() {
    const [first, second] = pointers.values();
    return first && second
      ? Math.hypot(first.x - second.x, first.y - second.y)
      : 0;
  }
  function down(event: PointerEvent) {
    if (event.button !== 0) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, point);
    origin = pointers.size === 1 ? point : undefined;
    moved = false;
    surface.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = distance();
    const point = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, point);
    if (pointers.size === 2 && before > 0) gestures.pinch(distance() / before);
    else gestures.drag(point.x - previous.x, point.y - previous.y);
    if (origin && Math.hypot(point.x - origin.x, point.y - origin.y) > 6)
      moved = true;
  }
  function up(event: PointerEvent) {
    if (!pointers.delete(event.pointerId) || !origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    origin = undefined;
    if (moved) {
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
        gestures.swipe(dx < 0 ? 1 : -1);
      return;
    }
    if (
      !document.elementFromPoint(event.clientX, event.clientY)?.closest('img')
    ) {
      gestures.dismiss();
      return;
    }
    const now = performance.now();
    if (lastTap > 0 && now - lastTap < 500) {
      gestures.doubleTap();
      lastTap = 0;
    } else lastTap = now;
  }
  function cancel() {
    pointers.clear();
    origin = undefined;
    lastTap = 0;
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  surface.addEventListener('pointerdown', down, { signal });
  surface.addEventListener('pointermove', move, { signal });
  surface.addEventListener('pointerup', up, { signal });
  surface.addEventListener('pointercancel', cancel, { signal });
  return () => listeners.abort();
}
