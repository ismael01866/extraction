import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { HoverCard } from './index';

describe('HoverCard', () => {
  it('renders a trigger and open content with compound sections', () => {
    render(
      <HoverCard open>
        <HoverCard.Trigger>Profile</HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content>
            <HoverCard.Section>
              <HoverCard.Title>Jane Doe</HoverCard.Title>
              <HoverCard.Description>Designer</HoverCard.Description>
            </HoverCard.Section>
          </HoverCard.Content>
        </HoverCard.Portal>
      </HoverCard>,
    );

    expect(screen.getByText('Profile')).toHaveClass('ex-hover-card-trigger');
    expect(screen.getByText('Jane Doe')).toHaveClass('ex-hover-card-title');
    expect(screen.getByText('Designer')).toHaveClass('ex-hover-card-description');
    expect(screen.getByText('Jane Doe').parentElement).toHaveClass('ex-hover-card-section');
  });

  it('supports a custom trigger element and title element', () => {
    render(
      <HoverCard open>
        <HoverCard.Trigger as="button">Open profile</HoverCard.Trigger>
        <HoverCard.Content>
          <HoverCard.Title as="h2">Profile title</HoverCard.Title>
        </HoverCard.Content>
      </HoverCard>,
    );

    expect(screen.getByRole('button', { name: 'Open profile' })).toHaveClass(
      'ex-hover-card-trigger',
    );
    expect(screen.getByRole('heading', { name: 'Profile title' })).toHaveClass(
      'ex-hover-card-title',
    );
  });
});
