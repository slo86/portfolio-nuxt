import type { Dictionary } from '../content/i18n';

type LinkLabels = Dictionary['header']['links'];
const sections = {
  home: 'home',
  work: 'work',
  about: 'skills',
  contact: 'contact',
} as const;

export interface NavigationItem {
  href: string;
  label: string;
}

export function getNavigationItems(
  homeHref: string,
  labels: LinkLabels,
  keys: readonly (keyof LinkLabels)[] = ['home', 'work', 'about', 'contact'],
): NavigationItem[] {
  return keys.map((key) => ({
    href: `${homeHref}#${sections[key]}`,
    label: labels[key],
  }));
}

export function isPlainPrimaryClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export function getNavigationAnchor(event: MouseEvent) {
  if (!isPlainPrimaryClick(event) || !(event.target instanceof Element))
    return null;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  return anchor && !anchor.target && !anchor.hasAttribute('download')
    ? anchor
    : null;
}

export function getHashTarget(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}
