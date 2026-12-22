import React from 'react';

import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FitText } from './index';

type ResizeEntry = { borderBoxSize: { inlineSize: number; blockSize: number }[] };
type ResizeCallback = (entries: ResizeEntry[]) => void;

describe('FitText', () => {
  let resizeCallback: ResizeCallback;
  const observe = vi.fn();
  const disconnect = vi.fn();

  beforeEach(() => {
    observe.mockClear();
    disconnect.mockClear();
    vi.stubGlobal(
      'ResizeObserver',
      vi.fn(function (callback: ResizeCallback) {
        resizeCallback = callback;
        return { observe, disconnect, unobserve: vi.fn() };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the default SVG and wraps plain content in compound elements', () => {
    render(<FitText data-testid="fit-text">Fit this text</FitText>);

    const root = screen.getByTestId('fit-text');
    expect(root.tagName).toBe('svg');
    expect(root).toHaveClass('ex-fit-text');
    expect(root).toHaveAttribute('viewBox', '0 0 100 100');
    expect(root).toHaveStyle({ opacity: '0' });
    expect(screen.getByText('Fit this text')).toHaveClass('ex-fit-text-target');
  });

  it('updates its viewBox after observing the target size and disconnects on unmount', () => {
    const { unmount } = render(
      <FitText data-testid="fit-text">
        <FitText.Content>
          <FitText.Target>Observed text</FitText.Target>
        </FitText.Content>
      </FitText>,
    );

    act(() => {
      resizeCallback([{ borderBoxSize: [{ inlineSize: 240, blockSize: 48 }] }]);
    });

    const root = screen.getByTestId('fit-text');
    expect(root).toHaveAttribute('viewBox', '0 0 240 48');
    expect(root).toHaveStyle({ opacity: '1' });
    expect(screen.getByText('Observed text')).toHaveClass('ex-fit-text-target');

    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
