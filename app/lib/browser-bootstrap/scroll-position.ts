import type { HeaderScrollState } from './header-scroll';

export interface DocumentScrollPosition {
  pathname: string;
  search: string;
  hash: string;
  scrollX: number;
  scrollY: number;
  scrollBottom: number | null;
  header: HeaderScrollState | null;
}

export function captureScrollPosition(
  { pathname, search, hash }: Pick<Location, 'pathname' | 'search' | 'hash'>,
  trigger?: HTMLElement,
): DocumentScrollPosition {
  const header = document.querySelector<HTMLElement>('.site-header');
  const scrollX = Math.max(0, window.scrollX);
  const scrollY = Math.max(0, window.scrollY);
  const fromHeader = header?.contains(trigger ?? null);
  return {
    pathname,
    search,
    hash,
    scrollX,
    scrollY,
    scrollBottom: trigger?.closest('.site-footer')
      ? Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight - scrollY,
        )
      : null,
    header: header
      ? {
          hidden: fromHeader
            ? false
            : header.classList.contains('site-header--hidden'),
          scrolled: fromHeader
            ? scrollY > 0
            : header.classList.contains('site-header--scrolled'),
          offset: fromHeader
            ? 0
            : Math.max(
                0,
                -(
                  Number.parseFloat(
                    header.style.getPropertyValue('--header-translate-y'),
                  ) || 0
                ),
              ),
        }
      : null,
  };
}

export function applyScrollPosition(position: DocumentScrollPosition) {
  const top =
    position.scrollBottom === null
      ? position.scrollY
      : Math.max(
          0,
          document.documentElement.scrollHeight -
            window.innerHeight -
            position.scrollBottom,
        );
  window.scrollTo({ left: position.scrollX, top, behavior: 'instant' });
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isPosition = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

export function parseScrollPosition(
  raw: string | null,
  pathname: string,
  search: string,
): DocumentScrollPosition | null {
  if (!raw) return null;
  let saved: unknown;
  try {
    saved = JSON.parse(raw);
  } catch {
    return null;
  }
  if (
    !isRecord(saved) ||
    saved.pathname !== pathname ||
    saved.search !== search ||
    !isPosition(saved.scrollX) ||
    !isPosition(saved.scrollY) ||
    (saved.scrollBottom !== null && !isPosition(saved.scrollBottom)) ||
    typeof saved.hash !== 'string' ||
    (saved.hash !== '' && !saved.hash.startsWith('#'))
  ) {
    return null;
  }
  const header = saved.header;
  return {
    pathname,
    search,
    hash: saved.hash,
    scrollX: saved.scrollX,
    scrollY: saved.scrollY,
    scrollBottom: saved.scrollBottom,
    header:
      isRecord(header) &&
      typeof header.hidden === 'boolean' &&
      typeof header.scrolled === 'boolean' &&
      isPosition(header.offset)
        ? {
            hidden: header.hidden,
            scrolled: header.scrolled,
            offset: header.offset,
          }
        : null,
  };
}
