import type { RefObject } from 'react';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useInViewProgress } from './use-in-view-progress';

import { act, renderHook } from '@testing-library/react';

describe('useInViewProgress', () => {
  let element: HTMLElement;
  let top: number;
  let observe: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let motionPreference: boolean;
  let motionChangeHandler: (() => void) | undefined;
  let matchMediaMock: ReturnType<typeof vi.fn>;
  let removeMediaChangeListener: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    element = document.createElement('div');
    top = 768;
    observe = vi.fn();
    disconnect = vi.fn();
    motionPreference = false;
    motionChangeHandler = undefined;
    document.documentElement.style.removeProperty(
      '--ex-options-enable-reduced-motion',
    );

    const mediaQuery = {
      get matches() {
        return motionPreference;
      },
      addEventListener: vi.fn((_event: string, handler: () => void) => {
        motionChangeHandler = handler;
      }),
      removeEventListener: (removeMediaChangeListener = vi.fn()),
    };
    matchMediaMock = vi.fn(() => mediaQuery);
    vi.stubGlobal('matchMedia', matchMediaMock);

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 768,
    });

    vi.spyOn(element, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          top,
          bottom: top + 100,
          height: 100,
        }) as DOMRect,
    );

    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        disconnect = disconnect;
      },
    );

    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const render = (options: Partial<Parameters<typeof useInViewProgress>[0]> = {}) => {
    const ref = { current: element } as RefObject<HTMLElement | null>;

    return renderHook(() =>
      useInViewProgress({
        ref,
        onProgress: vi.fn(),
        ...options,
      }),
    );
  };

  const scroll = () => {
    window.dispatchEvent(new Event('scroll'));
    const callback = vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0];
    callback?.(performance.now());
  };

  it('reports the initial progress', () => {
    top = 718;
    const onProgress = vi.fn();

    render({ onProgress });

    expect(onProgress).toHaveBeenCalledWith(expect.closeTo(50 / 868), element);
  });

  it('clamps progress below zero and above one', () => {
    top = 900;
    const onProgress = vi.fn();
    const below = render({ onProgress });
    below.unmount();

    expect(onProgress).toHaveBeenLastCalledWith(0, element);

    onProgress.mockClear();
    top = -100;
    render({ onProgress });

    expect(onProgress).toHaveBeenLastCalledWith(1, element);
  });

  it('updates progress on scroll', () => {
    top = 768;
    const onProgress = vi.fn();
    render({ onProgress });

    act(() => {
      top = 718;
      scroll();
    });

    expect(onProgress).toHaveBeenLastCalledWith(expect.closeTo(50 / 868), element);
  });

  it('coalesces scroll events into one measurement per frame', () => {
    const onProgress = vi.fn();
    render({ onProgress });
    onProgress.mockClear();

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
    });

    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(onProgress).not.toHaveBeenCalled();

    act(() => vi.mocked(requestAnimationFrame).mock.calls[0][0](performance.now()));
    expect(onProgress).toHaveBeenCalledTimes(1);
  });

  it('fires enter, leave, enter-back, and leave-back callbacks', () => {
    top = 768;
    const onEnter = vi.fn();
    const onLeave = vi.fn();
    const onEnterBack = vi.fn();
    const onLeaveBack = vi.fn();

    render({ onEnter, onLeave, onEnterBack, onLeaveBack });

    act(() => {
      top = 718;
      scroll();
    });
    expect(onEnter).toHaveBeenCalledWith(element);

    act(() => {
      top = -100;
      scroll();
    });
    expect(onLeave).toHaveBeenCalledWith(element);

    act(() => {
      top = -50;
      scroll();
    });
    expect(onEnterBack).toHaveBeenCalledWith(element);

    act(() => {
      top = 768;
      scroll();
    });
    expect(onLeaveBack).toHaveBeenCalledWith(element);
  });

  it('uses custom start and end anchors', () => {
    top = 334;
    const onProgress = vi.fn();

    render({
      onProgress,
      start: 'top top',
      end: 'bottom bottom',
    });

    expect(onProgress).toHaveBeenCalledWith(0.5, element);
  });

  it('applies reduced-motion progress', () => {
    top = 718;
    motionPreference = true;
    const onProgress = vi.fn();

    render({ onProgress });

    expect(onProgress).toHaveBeenCalledWith(1, element);
  });

  it('updates immediately when the reduced-motion preference changes', () => {
    top = 718;
    const onProgress = vi.fn();
    render({ onProgress, smooth: 0.2 });

    act(() => {
      motionPreference = true;
      motionChangeHandler?.();
    });

    expect(onProgress).toHaveBeenLastCalledWith(1, element);
  });

  it('does not move away from the target when the first animation timestamp is earlier', () => {
    top = 718;
    let frameCallback: ((timestamp: number) => void) | undefined;
    const onProgress = vi.fn();

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: (timestamp: number) => void) => {
        frameCallback = callback;

        return 1;
      }),
    );

    render({ onProgress, smooth: 0.2 });

    act(() => {
      top = 700;
      window.dispatchEvent(new Event('scroll'));
      frameCallback?.(0);
    });

    expect(frameCallback).toBeDefined();

    act(() => {
      frameCallback?.(0);
    });

    expect(onProgress).toHaveBeenLastCalledWith(expect.closeTo(50 / 868), element);
  });

  it('checks the shared motion preference once per update', () => {
    render({ smooth: 0.2 });
    matchMediaMock.mockClear();

    act(() => {
      scroll();
    });

    expect(matchMediaMock).toHaveBeenCalledTimes(1);
  });

  it('jumps directly when disabled', () => {
    top = 718;
    const onProgress = vi.fn();

    render({ enabled: false, onProgress });

    expect(onProgress).toHaveBeenCalledWith(expect.closeTo(50 / 868), element);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('disconnects observers and listeners on unmount', () => {
    const removeScroll = vi.spyOn(window, 'removeEventListener');
    const removeResize = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render();

    unmount();

    expect(disconnect).toHaveBeenCalled();
    expect(removeScroll).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeResize).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(removeMediaChangeListener).toHaveBeenCalledWith('change', expect.any(Function));
  });
});
