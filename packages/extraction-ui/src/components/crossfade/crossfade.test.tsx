import React from 'react';

import { describe, expect, it, vi } from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';

import { Crossfade } from './index';

describe('Crossfade', () => {
  it('renders children without adding item wrappers', () => {
    render(<Crossfade data-testid="fade">Content</Crossfade>);

    const root = screen.getByTestId('fade');
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('ex-crossfade');
    expect(root).toHaveTextContent('Content');
    expect(root).not.toHaveAttribute('data-active');
    expect(root.children).toHaveLength(0);
  });

  it('supports custom elements, classes and forwarded props', () => {
    const onClick = vi.fn();
    render(
      <Crossfade as="section" className="custom" id="featured" title="Fade" onClick={onClick} data-testid="fade">
        Content
      </Crossfade>,
    );

    const root = screen.getByTestId('fade');
    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('ex-crossfade', 'custom');
    expect(root).toHaveAttribute('id', 'featured');
    expect(root).toHaveAttribute('title', 'Fade');
    fireEvent.click(root);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders explicit items with polymorphic elements and forwarded props', () => {
    render(
      <Crossfade data-testid="fade">
        <Crossfade.Item as="article" className="custom" title="First">One</Crossfade.Item>
        <Crossfade.Item asChild><span>Two</span></Crossfade.Item>
      </Crossfade>,
    );

    expect(screen.getByTestId('fade').children).toHaveLength(2);
    expect(screen.getByText('One').tagName).toBe('ARTICLE');
    expect(screen.getByText('One')).toHaveClass('ex-crossfade-item', 'custom');
    expect(screen.getByText('One')).toHaveAttribute('title', 'First');
    expect(screen.getByText('Two').tagName).toBe('SPAN');
    expect(screen.getByText('Two')).toHaveClass('ex-crossfade-item');
  });

  it('reflects controlled active state for CSS transitions', () => {
    const { rerender } = render(<Crossfade active data-testid="fade">Content</Crossfade>);
    const root = screen.getByTestId('fade');
    expect(root).toHaveAttribute('data-active', 'true');

    rerender(<Crossfade active={false} data-testid="fade">Content</Crossfade>);
    expect(root).toHaveAttribute('data-active', 'false');

    rerender(<Crossfade data-testid="fade">Content</Crossfade>);
    expect(root).not.toHaveAttribute('data-active');
  });
});
