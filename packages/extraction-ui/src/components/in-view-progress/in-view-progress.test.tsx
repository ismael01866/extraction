import React from 'react';

import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InViewProgress } from './index';

const { useInViewMock, useInViewProgressMock } = vi.hoisted(() => ({
  useInViewMock: vi.fn<(...args: unknown[]) => { ref: { current: null }; isInView: boolean }>(),
  useInViewProgressMock: vi.fn<(...args: unknown[]) => void>(),
}));

vi.mock('../../hooks', () => ({
  useInView: (...args: unknown[]) => useInViewMock(...args),
  useInViewProgress: (...args: unknown[]) => useInViewProgressMock(...args),
}));

describe('InViewProgress', () => {
  beforeEach(() => {
    useInViewMock.mockReturnValue({ ref: { current: null }, isInView: true });
    useInViewProgressMock.mockClear();
  });

  it('renders with its class and forwards root margin to the in-view hook', () => {
    render(
      <InViewProgress rootMargin="20px" id="progress">
        Content
      </InViewProgress>,
    );

    const element = screen.getByText('Content');
    expect(element).toHaveClass('ex-in-view-progress');
    expect(element).toHaveAttribute('id', 'progress');
    expect(useInViewMock).toHaveBeenCalledWith({ rootMargin: '20px' });
    expect(useInViewProgressMock).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true, end: undefined }),
    );
  });

  it('applies interpolated variables and calls onProgress', () => {
    const onProgress = vi.fn();
    render(
      <InViewProgress vars={{ '--opacity': [0, 1] }} onProgress={onProgress}>
        Content
      </InViewProgress>,
    );

    const options = useInViewProgressMock.mock.calls[0][0] as {
      onProgress: (progress: number, element: HTMLElement) => void;
    };
    const element = document.createElement('div');

    options.onProgress(0.5, element);

    expect(element.style.getPropertyValue('--opacity')).toBe('0.5');
    expect(onProgress).toHaveBeenCalledWith(0.5, element);
  });

});
