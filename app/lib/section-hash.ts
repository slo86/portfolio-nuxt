import {
  anchorScrollEndEvent,
  isAnchorScrollActive,
  mobileInputQuery,
} from './anchor-scroll';
import { getNavigationAnchor } from './navigation';
import {
  readHistoryScrollPosition,
  saveHistoryScrollPosition,
} from '@/lib/browser-bootstrap/reload-scroll';

const sectionSelector = '[data-hash-section]';

export function installSectionHashSync() {
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>(sectionSelector),
  );

  if (sections.length === 0) return;

  let frameId = 0;
  let scrollEndTimer = 0;
  let pageHeight = 0;
  let restoreFrame = 0;
  let sectionOffsets: Array<{ section: HTMLElement; top: number }> = [];
  const mobileInput = window.matchMedia(mobileInputQuery);

  const updateHash = () => {
    frameId = 0;
    if (isAnchorScrollActive()) return;

    if (window.scrollY <= 0 && window.location.hash === '') {
      return;
    }

    const marker = window.scrollY + window.innerHeight * 0.35;
    let activeSection = sectionOffsets[0]?.section ?? sections[0]!;

    for (const entry of sectionOffsets) {
      if (entry.top > marker) break;
      activeSection = entry.section;
    }

    if (window.scrollY + window.innerHeight >= pageHeight - 2) {
      activeSection = sections[sections.length - 1]!;
    }

    const nextHash = `#${activeSection.id}`;

    if (window.location.hash !== nextHash) {
      const url = new URL(window.location.href);
      url.hash = nextHash;
      window.history.replaceState(window.history.state, '', url);
    }
  };

  const queueUpdate = () => {
    if (frameId === 0) {
      frameId = window.requestAnimationFrame(updateHash);
    }
  };

  const scheduleUpdate = () => {
    if (!mobileInput.matches) {
      queueUpdate();
      return;
    }

    window.clearTimeout(scrollEndTimer);
    scrollEndTimer = window.setTimeout(queueUpdate, 160);
  };

  const refreshMetrics = () => {
    sectionOffsets = sections.map((section) => ({
      section,
      top: section.getBoundingClientRect().top + window.scrollY,
    }));
    pageHeight = document.documentElement.scrollHeight;
    scheduleUpdate();
  };

  const resizeObserver = new ResizeObserver(refreshMetrics);

  // A scrollspy hash points to the section start, while Back should return to
  // the exact card the visitor left. Save that position on the history entry.
  const savePosition = (event: MouseEvent) => {
    const anchor = getNavigationAnchor(event);
    if (!anchor) return;
    const destination = new URL(anchor.href);
    if (
      destination.origin !== window.location.origin ||
      destination.pathname === window.location.pathname
    )
      return;
    saveHistoryScrollPosition();
  };
  const savedPosition = readHistoryScrollPosition();
  if (savedPosition) {
    restoreFrame = window.requestAnimationFrame(() => {
      window.scrollTo({
        left: savedPosition.x,
        top: savedPosition.y,
        behavior: 'instant',
      });
      refreshMetrics();
    });
  }

  refreshMetrics();
  resizeObserver.observe(document.documentElement);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', refreshMetrics);
  window.addEventListener(anchorScrollEndEvent, scheduleUpdate);
  document.addEventListener('click', savePosition, true);

  return () => {
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', refreshMetrics);
    window.removeEventListener(anchorScrollEndEvent, scheduleUpdate);
    document.removeEventListener('click', savePosition, true);
    resizeObserver.disconnect();
    window.clearTimeout(scrollEndTimer);
    if (frameId !== 0) window.cancelAnimationFrame(frameId);
    if (restoreFrame !== 0) window.cancelAnimationFrame(restoreFrame);
  };
}
