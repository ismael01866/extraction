import React, { createRef } from 'react';

import { describe, expect, it, vi } from 'vitest';

import { Reveal } from './index';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';

describe('Reveal', () => {
  it('renders with default direction and inactive state', () => {
    render(<Reveal data-testid="reveal">Content</Reveal>);

    const reveal = screen.getByTestId('reveal');
    expect(reveal.tagName).toBe('DIV');
    expect(reveal).toHaveClass('ex-reveal');
    expect(reveal).toHaveAttribute('data-direction', 'up');
    expect(reveal).not.toHaveAttribute('data-active');
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('supports polymorphic elements, class names, prop forwarding, and refs', async () => {
    const ref = createRef<HTMLElement>();
    const onClick = vi.fn();

    render(
      <Reveal
        as="section"
        active
        direction="left"
        className="custom-reveal"
        id="intro"
        data-testid="reveal"
        ref={ref}
        onClick={onClick}
      >
        Content
      </Reveal>,
    );

    const reveal = screen.getByTestId('reveal');
    expect(reveal.tagName).toBe('SECTION');
    expect(reveal).toHaveClass('ex-reveal', 'custom-reveal');
    expect(reveal).toHaveAttribute('id', 'intro');
    expect(reveal).toHaveAttribute('data-direction', 'left');
    await waitFor(() => expect(reveal).toHaveAttribute('data-active', 'true'));
    expect(ref.current).toBe(reveal);

    fireEvent.click(reveal);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('supports asChild and merges its class name with the child', () => {
    render(
      <Reveal asChild className="custom-reveal" data-testid="reveal">
        <section className="child-section">Content</section>
      </Reveal>,
    );

    const reveal = screen.getByTestId('reveal');
    expect(reveal.tagName).toBe('SECTION');
    expect(reveal).toHaveClass('ex-reveal', 'custom-reveal', 'child-section');
  });

  it('updates its active state and direction from props', async () => {
    const { rerender } = render(<Reveal data-testid="reveal">Content</Reveal>);
    const reveal = screen.getByTestId('reveal');

    rerender(
      <Reveal active direction="right" data-testid="reveal">
        Content
      </Reveal>,
    );
    await waitFor(() => expect(reveal).toHaveAttribute('data-active', 'true'));
    expect(reveal).toHaveAttribute('data-direction', 'right');

    rerender(
      <Reveal active={false} direction="down" data-testid="reveal">
        Content
      </Reveal>,
    );
    expect(reveal).not.toHaveAttribute('data-active');
    expect(reveal).toHaveAttribute('data-direction', 'down');
  });
});
