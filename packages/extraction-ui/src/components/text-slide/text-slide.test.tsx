import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { TextSlide } from './index';

describe('TextSlide', () => {
  it('wraps simple content in a track with a duplicate hidden from accessibility', () => {
    render(<TextSlide data-testid="text-slide">News</TextSlide>);

    const root = screen.getByTestId('text-slide');
    expect(root).toHaveClass('ex-text-slide');
    expect(screen.getAllByText('News')).toHaveLength(2);
    expect(screen.getAllByText('News')[0]).toHaveClass('ex-text-slide-item');
    expect(screen.getAllByText('News')[1]).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders compound tracks and items without adding automatic duplicates', () => {
    render(
      <TextSlide>
        <TextSlide.Track as="ul" data-testid="track">
          <TextSlide.Item as="li">One</TextSlide.Item>
          <TextSlide.Item as="li">Two</TextSlide.Item>
        </TextSlide.Track>
      </TextSlide>,
    );

    expect(screen.getByTestId('track').tagName).toBe('UL');
    expect(screen.getByText('One').tagName).toBe('LI');
    expect(screen.getByText('Two').tagName).toBe('LI');
    expect(screen.getAllByText('One')).toHaveLength(1);
  });
});
