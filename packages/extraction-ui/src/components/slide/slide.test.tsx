import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Slide } from './index';

describe('Slide', () => {
  it('renders the default root and item state', () => {
    render(
      <Slide data-testid="slide">
        <Slide.Item data-testid="first">First</Slide.Item>
        <Slide.Item data-testid="second">Second</Slide.Item>
      </Slide>,
    );

    const root = screen.getByTestId('slide');
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('ex-slide');
    expect(root).toHaveAttribute('data-direction', 'up');
    expect(root).toHaveAttribute('tabindex', '0');
    expect(screen.getByTestId('first')).toHaveAttribute('data-current', 'true');
    expect(screen.getByTestId('second')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('second')).toHaveAttribute('inert');
  });

  it('supports polymorphic elements, class names, and forwarded props', () => {
    render(
      <Slide as="section" className="custom-root" id="featured" data-testid="slide">
        <Slide.Item as="article" className="custom-item" title="first item" data-testid="first">
          First
        </Slide.Item>
        <Slide.Item>Second</Slide.Item>
      </Slide>,
    );

    const root = screen.getByTestId('slide');
    const item = screen.getByTestId('first');
    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('ex-slide', 'custom-root');
    expect(root).toHaveAttribute('id', 'featured');
    expect(item.tagName).toBe('ARTICLE');
    expect(item).toHaveClass('ex-slide-item', 'custom-item');
    expect(item).toHaveAttribute('title', 'first item');
  });

  it('supports asChild on items and merges the child class name', () => {
    render(
      <Slide>
        <Slide.Item asChild data-testid="first">
          <span className="child-item">First</span>
        </Slide.Item>
        <Slide.Item>Second</Slide.Item>
      </Slide>,
    );

    const item = screen.getByTestId('first');
    expect(item.tagName).toBe('SPAN');
    expect(item).toHaveClass('ex-slide-item', 'child-item');
  });

  it('switches on focus and pointer enter, then returns to the first item', () => {
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();
    const { rerender } = render(
      <Slide data-testid="slide" onFocus={onFocus} onPointerEnter={onPointerEnter}>
        <Slide.Item data-testid="first">First</Slide.Item>
        <Slide.Item data-testid="second">Second</Slide.Item>
      </Slide>,
    );

    const root = screen.getByTestId('slide');
    fireEvent.focus(root);
    expect(onFocus).toHaveBeenCalledOnce();
    expect(screen.getByTestId('second')).toHaveAttribute('data-current', 'true');
    fireEvent.blur(root);
    expect(screen.getByTestId('first')).toHaveAttribute('data-current', 'true');

    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(screen.getByTestId('second')).toHaveAttribute('data-current', 'true');
    fireEvent.pointerLeave(root);
    expect(screen.getByTestId('first')).toHaveAttribute('data-current', 'true');

    rerender(
      <Slide active direction="right" data-testid="slide">
        <Slide.Item data-testid="first">First</Slide.Item>
        <Slide.Item data-testid="second">Second</Slide.Item>
      </Slide>,
    );
    expect(root).toHaveAttribute('data-direction', 'right');
    expect(screen.getByTestId('second')).toHaveAttribute('data-current', 'true');
  });

});
