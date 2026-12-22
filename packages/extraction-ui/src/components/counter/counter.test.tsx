import React from 'react';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { Counter } from './counter';

import { act, render, screen } from '@testing-library/react';

describe('Counter reduced motion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the final value without scheduling a delay or animation', () => {
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal('matchMedia', vi.fn(() => media));
    const frame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);

    render(<Counter value={42} delay={1000} />);

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(frame).not.toHaveBeenCalled();
  });

  it('finishes an active animation when the preference changes', () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal('matchMedia', vi.fn(() => media));
    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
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
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal('matchMedia', vi.fn(() => media));
    const frame = vi.fn(() => 1);
    vi.stubGlobal('requestAnimationFrame', frame);
    document.documentElement.style.setProperty('--ex-options-enable-reduced-motion', '0');

    render(<Counter value={42} />);

    expect(frame).toHaveBeenCalled();

    document.documentElement.style.removeProperty('--ex-options-enable-reduced-motion');
  });
});
