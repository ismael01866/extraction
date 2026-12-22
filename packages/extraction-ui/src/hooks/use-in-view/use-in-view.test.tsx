import { vi } from 'vitest';

import { useInView } from './use-in-view';

import { act, renderHook } from '@testing-library/react';

describe('useInView', () => {
  let observe: ReturnType<typeof vi.fn>;
  let unobserve: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let ObserverMock: ReturnType<typeof vi.fn>;
  let callback: (entries: Record<string, any>[]) => void;

  const renderInView = (
    options: Record<string, any> = {},
    element: Element = document.createElement('div'),
  ) =>
    renderHook(
      (props: Record<string, any>) => {
        const value = useInView(props);

        (value.ref as any).current = element;

        return value;
      },
      { initialProps: options },
    );

  beforeEach(() => {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();

    ObserverMock = vi.fn(function (cb: typeof callback, _options: Record<string, any>) {
      callback = cb;

      return { observe, unobserve, disconnect };
    });

    vi.stubGlobal('IntersectionObserver', ObserverMock);
  });

  it('returns the initial inView state', () => {
    const { result } = renderInView({ initialInView: true });

    expect(result.current.isInView).toBe(true);
  });

  it('returns null entry before any observation fires', () => {
    const { result } = renderInView();

    expect(result.current.entry).toBeNull();
  });

  it('observes the element attached to the ref', () => {
    const element = document.createElement('div');

    renderInView({}, element);

    expect(observe).toHaveBeenCalledWith(element);
  });

  it('does not create an observer when the ref has no element', () => {
    renderHook(() => useInView({}));

    expect(ObserverMock).not.toHaveBeenCalled();
  });

  it('passes root, rootMargin and threshold to the observer', () => {
    const root = document.createElement('div');

    renderInView({ root, rootMargin: '10px', threshold: 0.5 });

    expect(ObserverMock.mock.calls[0][1]).toEqual({
      root,
      rootMargin: '10px',
      threshold: 0.5,
    });
  });

  it('updates isInView when the element enters the viewport', () => {
    const { result } = renderInView();

    act(() => {
      callback([{ isIntersecting: true, target: document.createElement('div') }]);
    });

    expect(result.current.isInView).toBe(true);
  });

  it('updates isInView when the element leaves the viewport', () => {
    const { result } = renderInView({ initialInView: true });

    act(() => {
      callback([{ isIntersecting: false, target: document.createElement('div') }]);
    });

    expect(result.current.isInView).toBe(false);
  });

  it('exposes the raw entry returned by the observer', () => {
    const target = document.createElement('div');
    const entry = {
      isIntersecting: false,
      target,
      boundingClientRect: { top: -10 } as DOMRectReadOnly,
    };

    const { result } = renderInView();

    act(() => {
      callback([entry]);
    });

    expect(result.current.entry).toEqual(entry);
  });

  it('updates entry across multiple intersection changes', () => {
    const target = document.createElement('div');
    const { result } = renderInView();

    act(() => {
      callback([
        { isIntersecting: false, target, boundingClientRect: { top: 200 } as DOMRectReadOnly },
      ]);
    });

    expect(result.current.entry?.boundingClientRect.top).toBe(200);

    act(() => {
      callback([
        { isIntersecting: false, target, boundingClientRect: { top: -5 } as DOMRectReadOnly },
      ]);
    });

    expect(result.current.entry?.boundingClientRect.top).toBe(-5);
  });

  it('uses the latest entry when several arrive in one batch', () => {
    const target = document.createElement('div');
    const { result } = renderInView();

    act(() => {
      callback([
        { isIntersecting: true, target },
        { isIntersecting: false, target },
      ]);
    });

    expect(result.current.isInView).toBe(false);
    expect(result.current.entry?.isIntersecting).toBe(false);
  });

  describe('once', () => {
    it('disconnects the observer after the element enters the viewport', () => {
      const element = document.createElement('div');

      renderInView({ once: true }, element);

      act(() => {
        callback([{ isIntersecting: true, target: element }]);
      });

      expect(disconnect).toHaveBeenCalled();
    });

    it('latches when an entry in a batch intersects before leaving', () => {
      const element = document.createElement('div');
      const { result } = renderInView({ once: true }, element);

      act(() => {
        callback([
          { isIntersecting: true, target: element },
          { isIntersecting: false, target: element },
        ]);
      });

      expect(result.current.isInView).toBe(true);
      expect(result.current.entry?.isIntersecting).toBe(false);
      expect(disconnect).toHaveBeenCalled();
    });

    it('keeps observing while the element has not intersected yet', () => {
      const element = document.createElement('div');

      renderInView({ once: true }, element);

      act(() => {
        callback([{ isIntersecting: false, target: element }]);
      });

      expect(disconnect).not.toHaveBeenCalled();
    });

    it('does not re-subscribe after it has fired, even if options change', () => {
      const element = document.createElement('div');
      const { rerender } = renderInView({ once: true, rootMargin: '0px' }, element);

      act(() => {
        callback([{ isIntersecting: true, target: element }]);
      });

      rerender({ once: true, rootMargin: '10px' });

      expect(ObserverMock).toHaveBeenCalledTimes(1);
    });

    it('stays in view after firing', () => {
      const element = document.createElement('div');
      const { result, rerender } = renderInView({ once: true, rootMargin: '0px' }, element);

      act(() => {
        callback([{ isIntersecting: true, target: element }]);
      });

      rerender({ once: true, rootMargin: '10px' });

      expect(result.current.isInView).toBe(true);
    });
  });

  describe('option changes', () => {
    it('recreates the observer when rootMargin changes', () => {
      const { rerender } = renderInView({ rootMargin: '0px' });

      rerender({ rootMargin: '20px' });

      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(ObserverMock).toHaveBeenCalledTimes(2);
      expect(ObserverMock.mock.calls[1][1]).toMatchObject({ rootMargin: '20px' });
    });

    it('recreates the observer when threshold changes', () => {
      const { rerender } = renderInView({ threshold: 0 });

      rerender({ threshold: 1 });

      expect(ObserverMock).toHaveBeenCalledTimes(2);
      expect(ObserverMock.mock.calls[1][1]).toMatchObject({ threshold: 1 });
    });

    it('recreates the observer when root changes', () => {
      const firstRoot = document.createElement('div');
      const secondRoot = document.createElement('div');
      const { rerender } = renderInView({ root: firstRoot });

      rerender({ root: secondRoot });

      expect(ObserverMock).toHaveBeenCalledTimes(2);
      expect(ObserverMock.mock.calls[1][1]).toMatchObject({ root: secondRoot });
    });

    it('does not recreate the observer when an array threshold has the same values', () => {
      const { rerender } = renderInView({ threshold: [0, 0.5, 1] });

      rerender({ threshold: [0, 0.5, 1] });

      expect(ObserverMock).toHaveBeenCalledTimes(1);
      expect(disconnect).not.toHaveBeenCalled();
    });

    it('recreates the observer when an array threshold has different values', () => {
      const { rerender } = renderInView({ threshold: [0, 0.5, 1] });

      rerender({ threshold: [0, 0.25, 1] });

      expect(ObserverMock).toHaveBeenCalledTimes(2);
    });

    it('does not recreate the observer when options are unchanged', () => {
      const { rerender } = renderInView({ rootMargin: '0px' });

      rerender({ rootMargin: '0px' });

      expect(ObserverMock).toHaveBeenCalledTimes(1);
    });
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = renderInView();

    unmount();

    expect(disconnect).toHaveBeenCalled();
  });
});
