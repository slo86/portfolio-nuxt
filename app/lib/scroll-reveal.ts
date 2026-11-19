import { getHashTarget } from './navigation';

/** CSS owns the initial reveal; JavaScript pauses only content below the fold. */
export function initializeScrollReveal(): () => void {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (
    motion.matches ||
    !('IntersectionObserver' in window) ||
    !('getAnimations' in Element.prototype) ||
    !('CSSAnimation' in window)
  ) {
    return () => {};
  }

  const pending = new Map<Element, Animation>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const animation = pending.get(entry.target);
        if (animation) {
          animation.id = 'reveal-slide-up';
          animation.play();
          pending.delete(entry.target);
        }
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.01 },
  );

  // The native fragment jump may still be pending when this script starts.
  let viewportBottom = window.innerHeight;
  const target = getHashTarget(window.location.hash);
  if (target) {
    viewportBottom = Math.max(
      viewportBottom,
      target.getBoundingClientRect().top + window.innerHeight,
    );
  }

  // Read geometry before changing playback. The 30px margin accounts for the
  // CSS entrance translation, so content at the viewport edge stays visible.
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal]'),
  ).map((element) => ({
    element,
    belowViewport: element.getBoundingClientRect().top >= viewportBottom + 30,
    animations: element.getAnimations(),
  }));
  for (const { element, belowViewport, animations } of candidates) {
    if (animations.some(({ id }) => id === 'reveal-slide-up')) continue;
    const animation = animations.find(
      (entry) =>
        entry instanceof CSSAnimation &&
        entry.animationName === 'reveal-slide-up',
    );
    if (!animation) continue;
    if (!belowViewport) {
      // Leave the CSS animation running, or finished, exactly as it was.
      // A released pending animation can enter the viewport between mounts.
      if (animation.id === 'reveal-pending') {
        animation.currentTime = 0;
        animation.play();
      }
      animation.id = 'reveal-slide-up';
      continue;
    }
    animation.id = 'reveal-pending';
    animation.pause();
    animation.currentTime = 0;
    pending.set(element, animation);
    observer.observe(element);
  }

  const observePending = () => {
    if (document.visibilityState !== 'visible' || motion.matches) return;
    for (const element of pending.keys()) {
      observer.unobserve(element);
      observer.observe(element);
    }
  };
  const releasePending = () => {
    observer.disconnect();
    for (const animation of pending.values()) animation.finish();
    pending.clear();
  };
  const handleMotionChange = () => {
    if (motion.matches) releasePending();
  };
  document.addEventListener('visibilitychange', observePending);
  motion.addEventListener('change', handleMotionChange);

  return () => {
    // A stopped enhancement must not leave content hidden.
    releasePending();
    document.removeEventListener('visibilitychange', observePending);
    motion.removeEventListener('change', handleMotionChange);
  };
}
