import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Crossfade } from '../crossfade';
import { Flip } from '../flip';
import { Reveal } from '../reveal';
import { Slide } from '../slide';

describe('motion effects', () => {
  let intersect: (entries: { isIntersecting: boolean }[]) => void;

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', vi.fn(function (callback: typeof intersect) {
      intersect = callback;
      return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
    }));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('switches slide items on focus and restores them on blur', () => {
    render(
      <Slide direction="left" data-testid="slide">
        <Slide.Item data-testid="first">First</Slide.Item>
        <Slide.Item data-testid="second">Second</Slide.Item>
      </Slide>,
    );
    const slide = screen.getByTestId('slide');
    const first = screen.getByTestId('first');
    const second = screen.getByTestId('second');
    expect(slide).toHaveAttribute('data-direction', 'left');
    expect(second).toHaveAttribute('inert');
    fireEvent.focus(slide);
    expect(first).toHaveAttribute('aria-hidden', 'true');
    expect(second).not.toHaveAttribute('inert');
    fireEvent.blur(slide);
    expect(first).toHaveAttribute('data-current', 'true');
  });

  it('keeps crossfade controlled when pointer events occur', () => {
    const { rerender } = render(
      <Crossfade active={false} data-testid="fade">
        <Crossfade.Item>First</Crossfade.Item>
        <Crossfade.Item>Second</Crossfade.Item>
      </Crossfade>,
    );
    fireEvent.focus(screen.getByTestId('fade'));
    expect(screen.getByText('First')).toHaveAttribute('data-current', 'true');
    rerender(
      <Crossfade active data-testid="fade">
        <Crossfade.Item>First</Crossfade.Item>
        <Crossfade.Item>Second</Crossfade.Item>
      </Crossfade>,
    );
    expect(screen.getByText('Second')).toHaveAttribute('data-current', 'true');
  });

  it('assigns flip faces independently of their order', () => {
    render(
      <Flip active axis="x" data-testid="flip">
        <Flip.Back>Back</Flip.Back>
        <Flip.Front>Front</Flip.Front>
      </Flip>,
    );
    expect(screen.getByTestId('flip')).toHaveAttribute('data-axis', 'x');
    expect(screen.getByText('Back')).toHaveAttribute('data-current', 'true');
    expect(screen.getByText('Front')).toHaveAttribute('inert');
  });

  it('reveals on intersection and honors a controlled override', () => {
    const { rerender } = render(<Reveal once={false} data-testid="reveal">Content</Reveal>);
    const reveal = screen.getByTestId('reveal');
    expect(reveal).not.toHaveAttribute('data-active');
    act(() => intersect([{ isIntersecting: true }]));
    expect(reveal).toHaveAttribute('data-active');
    act(() => intersect([{ isIntersecting: false }]));
    expect(reveal).not.toHaveAttribute('data-active');
    rerender(<Reveal active data-testid="reveal">Content</Reveal>);
    expect(reveal).toHaveAttribute('data-active');
  });
});
