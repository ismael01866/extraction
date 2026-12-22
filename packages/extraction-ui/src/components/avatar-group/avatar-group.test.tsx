import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { AvatarGroup } from './index';

describe('AvatarGroup', () => {
  it('renders as a div with the default horizontal orientation', () => {
    render(<AvatarGroup data-testid="avatar-group">Avatars</AvatarGroup>);

    const group = screen.getByTestId('avatar-group');
    expect(group.tagName).toBe('DIV');
    expect(group).toHaveClass('ex-avatar-group');
    expect(group).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('supports a custom element, orientation, and class name', () => {
    render(
      <AvatarGroup
        as="section"
        orientation="vertical"
        className="custom"
        data-testid="avatar-group"
      >
        Avatars
      </AvatarGroup>,
    );

    const group = screen.getByTestId('avatar-group');
    expect(group.tagName).toBe('SECTION');
    expect(group).toHaveClass('ex-avatar-group', 'custom');
    expect(group).toHaveAttribute('data-orientation', 'vertical');
  });
});
