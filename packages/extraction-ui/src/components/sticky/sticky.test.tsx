import React from 'react';

import { vi } from 'vitest';

import { Sticky } from './index';

import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('Sticky', () => {
  let user: ReturnType<typeof userEvent.setup>;

  let observe: ReturnType<typeof vi.fn>;
  let unobserve: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let resizeObserve: ReturnType<typeof vi.fn>;
  let resizeDisconnect: ReturnType<typeof vi.fn>;

  let callback: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void;
  let observerOptions: {
    root?: Element | Document | null;
    rootMargin?: string;
    threshold?: number | number[];
  };
  let observerInstances: number;

  // Defaults describe a stuck element: clipped by the 1px margin (ratio < 1) and pinned at the
  // stick line (rootBounds.top is already shrunk by `top + 1`, so 1 when `top` is 0).
  const triggerIntersection = (overrides: Partial<IntersectionObserverEntry>) => {
    act(() => {
      callback(
        [
          {
            isIntersecting: true,
            intersectionRatio: 0.9,
            boundingClientRect: {
              top: 0,
              bottom: 50,
            } as DOMRectReadOnly,
            rootBounds: {
              top: 1,
            } as DOMRectReadOnly,
            target: document.createElement('div'),
            ...overrides,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
  };

  beforeEach(() => {
    user = userEvent.setup();

    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    resizeObserve = vi.fn();
    resizeDisconnect = vi.fn();

    observerInstances = 0;

    class MockIntersectionObserver {
      constructor(
        cb: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void,
        options?: {
          root?: Element | Document | null;
          rootMargin?: string;
          threshold?: number | number[];
        },
      ) {
        callback = cb;
        observerOptions = options ?? {};
        observerInstances++;
      }

      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = resizeObserve;
        disconnect = resizeDisconnect;
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders with default div element when no as prop is provided', () => {
    render(<Sticky>Content</Sticky>);

    expect(screen.getByText(/content/i).tagName).toBe('DIV');
  });

  it('renders with custom element when as prop is provided', () => {
    render(<Sticky as="span">Content</Sticky>);

    expect(screen.getByText(/content/i).tagName).toBe('SPAN');
  });

  it('passes children through correctly', () => {
    render(
      <Sticky>
        <div>Child 1</div>
        <span>Child 2</span>
      </Sticky>,
    );

    expect(screen.getByText(/child 1/i)).toBeInTheDocument();
    expect(screen.getByText(/child 2/i)).toBeInTheDocument();
  });

  it('applies the default CSS class name', () => {
    render(<Sticky>Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveClass('ex-sticky');
  });

  it('passes additional classes properly to the element', () => {
    render(<Sticky className="custom-class">Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveClass('ex-sticky', 'custom-class');
  });

  it('passes additional props to the element', () => {
    render(<Sticky id="my-sticky">Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveAttribute('id', 'my-sticky');
  });

  it('passes event handlers to the element', async () => {
    const onClick = vi.fn();

    render(<Sticky onClick={onClick}>Click me</Sticky>);

    await user.click(screen.getByText(/click me/i));

    expect(onClick).toHaveBeenCalled();
  });

  it('passes style attributes to the element', () => {
    render(<Sticky style={{ color: '#ff0000', fontSize: '16px' }}>Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveStyle({
      color: '#ff0000',
      fontSize: '16px',
    });
  });

  it('preserves display name for debugging', () => {
    expect(Sticky.displayName).toBe('Sticky');
  });

  it('renders a single element with no sentinel sibling', () => {
    const { container } = render(<Sticky>Content</Sticky>);

    expect(container.children).toHaveLength(1);
    expect(container.querySelector('.ex-sticky-sentinel')).toBeNull();
  });

  it('observes the sticky element itself on mount', () => {
    render(<Sticky>Content</Sticky>);

    expect(observe).toHaveBeenCalledTimes(1);
    expect(observe).toHaveBeenCalledWith(screen.getByText(/content/i));
  });

  it('sets data-stuck to false initially', () => {
    render(<Sticky>Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('does not mark as stuck while the element is fully visible', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      intersectionRatio: 1,
      boundingClientRect: {
        top: 200,
        bottom: 250,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('marks as stuck when the element is pinned at the sticky boundary', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      intersectionRatio: 0.9,
      boundingClientRect: {
        top: 0,
        bottom: 50,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'true');
  });

  it('does not mark as stuck when clipped by the bottom edge of the root', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      intersectionRatio: 0.5,
      boundingClientRect: {
        top: 700,
        bottom: 750,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('unsets stuck once the element is fully visible again', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({});

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'true');

    triggerIntersection({
      intersectionRatio: 1,
      boundingClientRect: {
        top: 120,
        bottom: 170,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('calls onStuckChange when the stuck state changes', () => {
    const onStuckChange = vi.fn();

    render(<Sticky onStuckChange={onStuckChange}>Content</Sticky>);

    triggerIntersection({});

    expect(onStuckChange).toHaveBeenCalledWith(true);
  });

  it('does not recreate the observer when the callback changes', () => {
    const onStuckChange = vi.fn();

    const { rerender } = render(<Sticky onStuckChange={onStuckChange}>Content</Sticky>);

    const initialInstances = observerInstances;

    rerender(<Sticky onStuckChange={() => {}}>Content</Sticky>);

    expect(observerInstances).toBe(initialInstances);
  });

  it('uses the provided scroll root', () => {
    const root = document.createElement('div');

    render(<Sticky root={root}>Content</Sticky>);

    expect(observerOptions.root).toBe(root);
  });

  it('observes with a full-visibility threshold', () => {
    render(<Sticky>Content</Sticky>);

    expect(observerOptions.threshold).toEqual([1]);
  });

  it('shrinks the root by 1px when there is no top offset', () => {
    render(<Sticky>Content</Sticky>);

    expect(observerOptions.rootMargin).toBe('-1px 0px 0px 0px');
  });

  it('uses the computed top offset plus 1px for the intersection boundary', () => {
    render(<Sticky style={{ top: '40px' }}>Content</Sticky>);

    expect(observerOptions.rootMargin).toBe('-41px 0px 0px 0px');
  });

  it('marks as stuck relative to the configured sticky offset', () => {
    render(<Sticky style={{ top: '40px' }}>Content</Sticky>);

    triggerIntersection({
      intersectionRatio: 0.9,
      rootBounds: {
        top: 41,
      } as DOMRectReadOnly,
      boundingClientRect: {
        top: 40,
        bottom: 90,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'true');
  });

  it('recreates the observer on window resize when the computed top changed', () => {
    render(<Sticky>Content</Sticky>);

    expect(observerInstances).toBe(1);

    screen.getByText(/content/i).setAttribute('style', 'top: 40px');

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(observerInstances).toBe(2);
    expect(observerOptions.rootMargin).toBe('-41px 0px 0px 0px');
  });

  it('recreates the observer when the computed top changes without a window resize', async () => {
    render(<Sticky>Content</Sticky>);

    screen.getByText(/content/i).setAttribute('style', 'top: 40px');

    await waitFor(() => expect(observerInstances).toBe(2));
    expect(observerOptions.rootMargin).toBe('-41px 0px 0px 0px');
  });

  it('observes and disconnects the sticky element and root for resizes', () => {
    const root = document.createElement('div');
    const { unmount } = render(<Sticky root={root}>Content</Sticky>);

    expect(resizeObserve).toHaveBeenCalledWith(screen.getByText(/content/i));
    expect(resizeObserve).toHaveBeenCalledWith(root);
    unmount();
    expect(resizeDisconnect).toHaveBeenCalled();
  });

  it('keeps the observer on window resize when the computed top is unchanged', () => {
    render(<Sticky>Content</Sticky>);

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(observerInstances).toBe(1);
  });

  it('disconnects the intersection observer on unmount', () => {
    const { unmount } = render(<Sticky>Content</Sticky>);

    unmount();

    expect(disconnect).toHaveBeenCalled();
  });

  it('removes the window resize listener on unmount', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<Sticky>Content</Sticky>);

    unmount();

    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });
});
