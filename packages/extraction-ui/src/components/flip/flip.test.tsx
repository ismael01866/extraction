import React from 'react';

import { describe, expect, it, vi } from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';

import { Flip } from './index';

describe('Flip', () => {
  it('wraps plain children in front and back faces', () => {
    render(
      <Flip data-testid="flip">
        <span>Content</span>
      </Flip>,
    );

    const root = screen.getByTestId('flip');
    const faces = root.querySelectorAll('.ex-flip-item');

    expect(root).toHaveAttribute('data-direction', 'horizontal');
    expect(faces).toHaveLength(2);
    expect(faces[0]).toHaveAttribute('data-side', 'first');
    expect(faces[1]).toHaveAttribute('data-side', 'second');
    expect(faces[1]).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByText('Content')).toHaveLength(2);
  });

  it('keeps explicitly composed faces without adding generated faces', () => {
    render(
      <Flip data-testid="flip">
        <Flip.Front data-testid="front">Front</Flip.Front>
        <Flip.Back data-testid="back">Back</Flip.Back>
      </Flip>,
    );

    expect(screen.getByTestId('flip').querySelectorAll('.ex-flip-item')).toHaveLength(2);
    expect(screen.getByTestId('front')).toHaveAttribute('data-side', 'first');
    expect(screen.getByTestId('back')).toHaveAttribute('data-side', 'second');
  });

  it('keeps explicitly composed faces without adding generated wrappers', () => {
    render(
      <Flip data-testid="flip">
        <Flip.Front>Front</Flip.Front>
        <Flip.Back>Back</Flip.Back>
      </Flip>,
    );

    expect(screen.getByTestId('flip').querySelectorAll('.ex-flip-item')).toHaveLength(2);
    expect(screen.getByText('Front')).toHaveAttribute('data-side', 'first');
    expect(screen.getByText('Back')).toHaveAttribute('data-side', 'second');
  });

  it('supports polymorphic elements, class names, and forwarded props', () => {
    render(
      <Flip as="section" className="custom-root" id="featured" data-testid="flip">
        <Flip.Front as="article" className="custom-face" title="front" data-testid="front">
          Front
        </Flip.Front>
        <Flip.Back>Back</Flip.Back>
      </Flip>,
    );

    const root = screen.getByTestId('flip');
    const front = screen.getByTestId('front');

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('ex-flip', 'custom-root');
    expect(root).toHaveAttribute('id', 'featured');
    expect(front.tagName).toBe('ARTICLE');
    expect(front).toHaveClass('ex-flip-item', 'custom-face');
    expect(front).toHaveAttribute('title', 'front');
  });

  it('forwards the controlled active state', () => {
    render(<Flip active data-testid="flip">Content</Flip>);

    expect(screen.getByTestId('flip')).toHaveAttribute('data-active', 'true');
  });

  it('supports horizontal and vertical flip directions', () => {
    const { rerender } = render(<Flip direction="horizontal" data-testid="flip">Content</Flip>);

    const root = screen.getByTestId('flip');
    expect(root).toHaveAttribute('data-direction', 'horizontal');

    rerender(
      <Flip direction="vertical" data-testid="flip">
        Content
      </Flip>,
    );
    expect(root).toHaveAttribute('data-direction', 'vertical');
  });

  it('composes focus handling with the caller handler', () => {
    const onFocus = vi.fn();
    render(
      <Flip data-testid="flip" tabIndex={0} onFocus={onFocus}>
        Content
      </Flip>,
    );

    fireEvent.focus(screen.getByTestId('flip'));

    expect(onFocus).toHaveBeenCalledOnce();
  });
});
