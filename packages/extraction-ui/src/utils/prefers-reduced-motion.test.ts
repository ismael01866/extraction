import { afterEach, describe, expect, it, vi } from 'vitest';

import { prefersReducedMotion, subscribeToReducedMotionChange } from './prefers-reduced-motion';

const reducedMotionOption = '--ex-options-enable-reduced-motion';

describe('prefersReducedMotion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty(reducedMotionOption);
  });

  it('returns false when window is unavailable', () => {
    vi.stubGlobal('window', undefined);

    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns false when matchMedia is unavailable', () => {
    vi.stubGlobal('window', {});

    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns false when reduced motion is not requested', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });

    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns true when reduced motion is requested and the option is unset', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });

    expect(prefersReducedMotion()).toBe(true);
  });

  it('returns false when reduced motion is explicitly disabled', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    document.documentElement.style.setProperty(reducedMotionOption, '0');

    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('subscribeToReducedMotionChange', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty(reducedMotionOption);
  });

  it('subscribes to preference changes and returns an unsubscribe function', () => {
    let changeHandler: (() => void) | undefined;
    const media = {
      matches: false,
      addEventListener: vi.fn((_event: string, handler: () => void) => {
        changeHandler = handler;
      }),
      removeEventListener: vi.fn(),
    };
    const matchMedia = vi.fn(() => media);
    const listener = vi.fn();
    vi.stubGlobal('window', { matchMedia });

    const unsubscribe = subscribeToReducedMotionChange(listener);

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    expect(media.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    media.matches = true;
    changeHandler?.();

    expect(listener).toHaveBeenCalledWith(true);

    unsubscribe();

    expect(media.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('returns a no-op unsubscribe function when matchMedia is unavailable', () => {
    vi.stubGlobal('window', {});

    expect(() => subscribeToReducedMotionChange(vi.fn())()).not.toThrow();
  });
});
