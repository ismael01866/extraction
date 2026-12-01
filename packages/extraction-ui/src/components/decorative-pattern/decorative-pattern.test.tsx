import React from 'react';

import { beforeAll, describe, expect, it } from 'vitest';

import { DecorativePattern } from './decorative-pattern';

import { render, screen } from '@testing-library/react';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe('DecorativePattern', () => {
  it('renders a hidden div with the pattern class by default', () => {
    render(<DecorativePattern data-testid="pattern" />);

    const pattern = screen.getByTestId('pattern');
    expect(pattern.tagName).toBe('DIV');
    expect(pattern).toHaveClass('ex-decorative-pattern');
    expect(pattern).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders the default dot icon when there are no children', () => {
    const { container } = render(<DecorativePattern />);

    const icons = container.querySelectorAll('.ex-decorative-pattern-icon');
    expect(icons).toHaveLength(1);
    expect(icons[0].querySelector('svg')).toBeInTheDocument();
  });

  it('renders custom children instead of the default icon', () => {
    const { container } = render(
      <DecorativePattern>
        <span data-testid="custom-icon">Icon</span>
      </DecorativePattern>,
    );

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('supports custom elements with the as prop', () => {
    render(<DecorativePattern as="section" data-testid="pattern" />);

    expect(screen.getByTestId('pattern').tagName).toBe('SECTION');
  });

  it('passes additional props and merges custom class names', () => {
    render(<DecorativePattern className="custom-pattern" data-testid="pattern" id="pattern-id" />);

    const pattern = screen.getByTestId('pattern');
    expect(pattern).toHaveClass('ex-decorative-pattern', 'custom-pattern');
    expect(pattern).toHaveAttribute('id', 'pattern-id');
  });
});
