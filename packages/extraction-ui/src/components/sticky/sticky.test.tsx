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
  let observerOptions: { root?: Element | Document | null; rootMargin?: string };
  let observerInstances: number;

  const triggerIntersection = (overrides: Partial<IntersectionObserverEntry>) => {
    act(() => {
      callback(
        [
          {
            isIntersecting: false,
            boundingClientRect: {
              top: -10,
              bottom: -9,
            } as DOMRectReadOnly,
            rootBounds: {
              top: 0,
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
        options?: { root?: Element | Document | null; rootMargin?: string },
      ) {
        callback = cb;
        observerOptions = options ?? {};
        observerInstances++;
      }

      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
    }

    class MockResizeObserver {
      constructor(_cb: (entries: unknown[], observer: unknown) => void) {}

      observe = resizeObserve;
      unobserve = vi.fn();
      disconnect = resizeDisconnect;
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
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

  it('observes the sentinel element on mount', () => {
    render(<Sticky>Content</Sticky>);

    expect(observe).toHaveBeenCalledTimes(1);
  });

  it('sets data-stuck to false initially', () => {
    render(<Sticky>Content</Sticky>);

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('does not mark as stuck when the sentinel has not reached the sticky boundary', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      isIntersecting: false,
      boundingClientRect: {
        top: 200,
        bottom: 201,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('marks as stuck when the sentinel crosses the viewport boundary', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      isIntersecting: false,
      boundingClientRect: {
        top: -10,
        bottom: -9,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'true');
  });

  it('unsets stuck once the sentinel is back in view', () => {
    render(<Sticky>Content</Sticky>);

    triggerIntersection({
      isIntersecting: false,
    });

    triggerIntersection({
      isIntersecting: true,
      boundingClientRect: {
        top: 0,
        bottom: 1,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'false');
  });

  it('calls onStuckChange when the stuck state changes', () => {
    const onStuckChange = vi.fn();

    render(<Sticky onStuckChange={onStuckChange}>Content</Sticky>);

    triggerIntersection({
      isIntersecting: false,
    });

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

  it('uses the computed top offset for the intersection boundary', () => {
    render(<Sticky style={{ top: '40px' }}>Content</Sticky>);

    expect(observerOptions.rootMargin).toBe('-40px 0px 0px 0px');
  });

  it('marks as stuck relative to the configured sticky offset', () => {
    render(<Sticky style={{ top: '40px' }}>Content</Sticky>);

    triggerIntersection({
      isIntersecting: false,
      rootBounds: {
        top: 40,
      } as DOMRectReadOnly,
      boundingClientRect: {
        top: 39,
        bottom: 40,
      } as DOMRectReadOnly,
    });

    expect(screen.getByText(/content/i)).toHaveAttribute('data-stuck', 'true');
  });

  it('recreates the observer when the computed top changes', async () => {
    render(<Sticky>Content</Sticky>);

    const stickyElement = screen.getByText(/content/i);

    expect(observerInstances).toBe(1);

    stickyElement.setAttribute('style', 'top: 40px');

    await waitFor(() => {
      expect(observerInstances).toBe(2);
    });

    expect(observerOptions.rootMargin).toBe('-40px 0px 0px 0px');
  });

  it('observes the sticky element with ResizeObserver', () => {
    render(<Sticky>Content</Sticky>);

    expect(resizeObserve).toHaveBeenCalled();
  });

  it('disconnects the intersection observer on unmount', () => {
    const { unmount } = render(<Sticky>Content</Sticky>);

    unmount();

    expect(disconnect).toHaveBeenCalled();
  });

  it('disconnects the resize observer on unmount', () => {
    const { unmount } = render(<Sticky>Content</Sticky>);

    unmount();

    expect(resizeDisconnect).toHaveBeenCalled();
  });
});
