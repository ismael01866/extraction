import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { Element } from './index';

describe('Element', () => {
  it('renders a div and combines base and custom classes', () => {
    render(
      <Element cssClassName="base" className="custom" data-testid="element">
        Content
      </Element>,
    );

    const element = screen.getByTestId('element');
    expect(element.tagName).toBe('DIV');
    expect(element).toHaveClass('base', 'custom');
  });

  it('supports a custom tag and forwards attributes', () => {
    render(
      <Element as="section" id="custom-element">
        Content
      </Element>,
    );

    const element = screen.getByText('Content');
    expect(element.tagName).toBe('SECTION');
    expect(element).toHaveAttribute('id', 'custom-element');
  });

  it('renders its child through the Radix slot when asChild is enabled', () => {
    render(
      <Element asChild cssClassName="base" className="custom">
        <a href="/docs">Documentation</a>
      </Element>,
    );

    const link = screen.getByRole('link', { name: 'Documentation' });
    expect(link).toHaveClass('base', 'custom');
    expect(link).toHaveAttribute('href', '/docs');
  });

  it('does not render children for an image element', () => {
    const { container } = render(
      <Element as="img" src="/image.png">
        Not rendered
      </Element>,
    );

    expect(container.querySelector('img')).toHaveAttribute('src', '/image.png');
    expect(container).not.toHaveTextContent('Not rendered');
  });
});
