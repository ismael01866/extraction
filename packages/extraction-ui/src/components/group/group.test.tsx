import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { Group } from './index';

describe('Group', () => {
  it('renders with the default class and horizontal orientation', () => {
    render(<Group data-testid="group">Content</Group>);

    const group = screen.getByTestId('group');
    expect(group.tagName).toBe('DIV');
    expect(group).toHaveClass('ex-group');
    expect(group).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('supports a custom element, orientation, and additional props', () => {
    render(
      <Group as="section" orientation="vertical" id="vertical-group">
        Content
      </Group>,
    );

    const group = screen.getByText('Content');
    expect(group.tagName).toBe('SECTION');
    expect(group).toHaveAttribute('data-orientation', 'vertical');
    expect(group).toHaveAttribute('id', 'vertical-group');
  });
});
