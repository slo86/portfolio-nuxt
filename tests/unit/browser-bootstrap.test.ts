import { describe, expect, it } from 'vitest';
import { createHeaderScrollTracker } from '@/lib/browser-bootstrap/header-scroll';
import {
  parseScrollPosition,
  type DocumentScrollPosition,
} from '@/lib/browser-bootstrap/scroll-position';

describe('header scroll behavior', () => {
  it('follows the first departure from the top before hiding completely', () => {
    const tracker = createHeaderScrollTracker(0, 80);
    expect(tracker.update(40, 80)).toMatchObject({
      hidden: false,
      scrolled: false,
      offset: 40,
    });
    expect(tracker.update(80, 80)).toMatchObject({
      hidden: true,
      scrolled: true,
      offset: 80,
    });
    expect(tracker.update(500, 80).hidden).toBe(true);
  });

  it('accumulates small movements but ignores jitter when the direction changes', () => {
    const tracker = createHeaderScrollTracker(500, 80);
    expect(tracker.update(497, 80).hidden).toBe(true);
    expect(tracker.update(494, 80).hidden).toBe(true);
    expect(tracker.update(492, 80)).toMatchObject({ hidden: false, offset: 0 });
    expect(tracker.update(495, 80).hidden).toBe(false);
    expect(tracker.update(493, 80).hidden).toBe(false);
    expect(tracker.update(500, 80).hidden).toBe(false);
    expect(tracker.update(501, 80).hidden).toBe(true);
  });

  it('preserves the header restored by a language switch until the user scrolls', () => {
    const restored = { hidden: false, scrolled: true, offset: 0 };
    const tracker = createHeaderScrollTracker(0, 80, restored);
    expect(tracker.update(900, 80, true)).toMatchObject(restored);
    expect(tracker.update(900, 80)).toMatchObject(restored);
    expect(tracker.update(908, 80).hidden).toBe(true);
  });

  it('keeps the menu header visible while the body scroll position is locked', () => {
    const tracker = createHeaderScrollTracker(900, 80);
    expect(tracker.show(900)).toMatchObject({ hidden: false, scrolled: true });
    tracker.update(0, 80, true);
    tracker.update(900, 80, true);
    expect(tracker.update(902, 80).hidden).toBe(false);
    expect(tracker.update(910, 80).hidden).toBe(true);
  });

  it('adapts a hidden header to its resized height and resets at the top', () => {
    const tracker = createHeaderScrollTracker(900, 80);
    expect(tracker.update(900, 64)).toMatchObject({ hidden: true, offset: 64 });
    expect(tracker.update(-10, 64)).toMatchObject({
      hidden: false,
      scrolled: false,
      offset: 0,
    });
    expect(tracker.update(20, 64)).toMatchObject({
      hidden: false,
      scrolled: false,
      offset: 20,
    });
  });
});

describe('saved locale scroll position', () => {
  const position: DocumentScrollPosition = {
    pathname: '/ru',
    search: '?source=portfolio',
    hash: '#work',
    scrollX: 0,
    scrollY: 900,
    scrollBottom: null,
    header: { hidden: false, scrolled: true, offset: 0 },
  };
  const parse = (value: unknown) =>
    parseScrollPosition(JSON.stringify(value), '/ru', '?source=portfolio');

  it('accepts absolute and footer-relative positions', () => {
    expect(parse(position)).toEqual(position);
    const footerPosition = {
      ...position,
      hash: '',
      scrollBottom: 40,
      header: null,
    };
    expect(parse(footerPosition)).toEqual(footerPosition);
  });

  it('ignores missing or malformed storage values', () => {
    expect(parseScrollPosition(null, '/ru', '')).toBeNull();
    expect(parseScrollPosition('{broken', '/ru', '')).toBeNull();
    expect(parse(null)).toBeNull();
    expect(parse([])).toBeNull();
  });

  it.each([
    { pathname: '/' },
    { search: '?source=other' },
    { scrollX: -1 },
    { scrollY: '900' },
    { scrollY: Infinity },
    { scrollBottom: -1 },
    { scrollBottom: undefined },
    { hash: {} },
    { hash: 'work' },
  ])('rejects invalid data or a different destination: %j', (override) => {
    expect(parse({ ...position, ...override })).toBeNull();
  });

  it.each([
    undefined,
    { hidden: 'false', scrolled: true, offset: 0 },
    { hidden: false, scrolled: true, offset: -20 },
  ])(
    'restores valid scroll coordinates even when optional header data is invalid: %j',
    (header) => {
      expect(parse({ ...position, header })).toEqual({
        ...position,
        header: null,
      });
    },
  );
});
