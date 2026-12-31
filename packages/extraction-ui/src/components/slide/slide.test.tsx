import React from 'react';

import { describe, expect, it, vi } from 'vitest';

import { Slide } from './index';

import { fireEvent, render, screen } from '@testing-library/react';

describe('Slide', () => {
  it('renders the default root and items', () => {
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
    expect(root).not.toHaveAttribute('data-active');
    expect(root).not.toHaveAttribute('tabindex');
    expect(screen.getByTestId('first')).toHaveClass('ex-slide-item');
    expect(screen.getByTestId('second')).toHaveClass('ex-slide-item');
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

  it('reflects the active and direction props', () => {
    const { rerender } = render(
      <Slide active data-testid="slide">
        <Slide.Item>First</Slide.Item>
        <Slide.Item>Second</Slide.Item>
      </Slide>,
    );

    const root = screen.getByTestId('slide');
    expect(root).toHaveAttribute('data-active', 'true');

    rerender(
      <Slide active={false} direction="right" data-testid="slide">
        <Slide.Item>First</Slide.Item>
        <Slide.Item>Second</Slide.Item>
      </Slide>,
    );
    expect(root).toHaveAttribute('data-active', 'false');
    expect(root).toHaveAttribute('data-direction', 'right');
  });

  it('forwards event handlers to the root', () => {
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();
    render(
      <Slide data-testid="slide" onFocus={onFocus} onPointerEnter={onPointerEnter}>
        <Slide.Item>First</Slide.Item>
        <Slide.Item>Second</Slide.Item>
      </Slide>,
    );

    const root = screen.getByTestId('slide');
    fireEvent.focus(root);
    fireEvent.pointerEnter(root);
    expect(onFocus).toHaveBeenCalledOnce();
    expect(onPointerEnter).toHaveBeenCalledOnce();
  });
});
