import React from 'react';

import { act, render } from '@testing-library/react';
import { vi } from 'vitest';

import { useStuck } from './use-stuck';

describe('useStuck', () => {
  let intersectionCallback: (
    entries: IntersectionObserverEntry[],
    observer: IntersectionObserver,
  ) => void;

  beforeEach(() => {
    class MockIntersectionObserver {
      constructor(
        callback: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void,
      ) {
        intersectionCallback = callback;
      }

      observe = vi.fn();
      disconnect = vi.fn();
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('updates the stuck state and notifies the callback', () => {
    const onStuckChange = vi.fn();
    const HookHarness = () => {
      const { elRef } = useStuck<HTMLDivElement>(onStuckChange);

      return <div ref={elRef} />;
    };

    const { container } = render(<HookHarness />);

    act(() => {
      intersectionCallback(
        [
          {
            intersectionRatio: 0.9,
            boundingClientRect: { top: 0 } as DOMRectReadOnly,
            rootBounds: { top: 1 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    expect(container.firstElementChild).toHaveAttribute('data-stuck', 'true');
    expect(onStuckChange).toHaveBeenLastCalledWith(true);
  });
});