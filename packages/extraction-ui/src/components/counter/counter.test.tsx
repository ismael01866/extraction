import React from 'react';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { Counter } from './counter';

import { act, render, screen } from '@testing-library/react';

describe('Counter reduced motion', () => {
  const animationsDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');

  const mockAnimation = () => {
    const animation = { currentTime: 100, playState: 'running' };
    Object.defineProperty(Element.prototype, 'getAnimations', {
      configurable: true,
      value: () => [animation],
    });
    return animation;
  };

  afterEach(() => {
    if (animationsDescriptor) {
      Object.defineProperty(Element.prototype, 'getAnimations', animationsDescriptor);
    } else {
      Reflect.deleteProperty(Element.prototype, 'getAnimations');
    }
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the final value without scheduling a delay or animation', () => {
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => media),
    );
    const frame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);

    render(<Counter value={42} />);

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(frame).not.toHaveBeenCalled();
  });

  it('finishes an active animation when the preference changes', () => {
    mockAnimation();
    const media = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => media),
    );
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 1),
    );
    const cancel = vi.fn();
    vi.stubGlobal('cancelAnimationFrame', cancel);

    render(<Counter value={42} />);
    act(() => {
      media.matches = true;
      media.dispatchEvent(new Event('change'));
    });

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(cancel).toHaveBeenCalledWith(1);
  });

  it('keeps animating when reduced motion is explicitly disabled', () => {
    mockAnimation();
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => media),
    );
    const frame = vi.fn(() => 1);
    vi.stubGlobal('requestAnimationFrame', frame);
    document.documentElement.style.setProperty('--ex-options-enable-reduced-motion', '0');

    render(<Counter value={42} />);

    expect(frame).toHaveBeenCalled();

    document.documentElement.style.removeProperty('--ex-options-enable-reduced-motion');
  });

  it('uses CSS animation progress and starts value changes from the displayed value', () => {
    const animation = mockAnimation();
    let tick: (timestamp: number) => void = () => {};
    vi.stubGlobal('requestAnimationFrame', (callback: (timestamp: number) => void) => {
      tick = callback;
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    const style = document.createElement('span').style;
    style.setProperty('--ex-counter-progress', '0.5');
    vi.spyOn(window, 'getComputedStyle').mockReturnValue(style);

    const { rerender } = render(<Counter value={100} />);
    expect(animation.currentTime).toBe(0);
    act(() => tick(16));
    expect(screen.getByText('50')).toBeInTheDocument();

    rerender(<Counter value={150} />);
    act(() => tick(32));
    expect(screen.getByText('100')).toBeInTheDocument();

    style.setProperty('--ex-counter-progress', '1');
    animation.playState = 'finished';
    act(() => tick(48));
    expect(screen.getByText('150')).toBeInTheDocument();
  });
});
