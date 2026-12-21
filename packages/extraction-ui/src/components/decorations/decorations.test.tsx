import React from 'react';

import { describe, expect, it } from 'vitest';

import { Decorations } from './index';

import { render, screen } from '@testing-library/react';

describe('Decorations', () => {
  it('renders a hidden div with the default class', () => {
    render(<Decorations data-testid="decorations" />);

    const decorations = screen.getByTestId('decorations');
    expect(decorations.tagName).toBe('DIV');
    expect(decorations).toHaveClass('ex-decorations');
    expect(decorations).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders indicators at the default positions', () => {
    const { container } = render(<Decorations />);

    const indicators = container.querySelectorAll('.ex-decorations-indicator');
    expect(indicators).toHaveLength(4);
    expect(indicators[0]).toHaveClass('pos-out-top-start');
    expect(indicators[1]).toHaveClass('pos-out-top-end');
    expect(indicators[2]).toHaveClass('pos-out-bottom-start');
    expect(indicators[3]).toHaveClass('pos-out-bottom-end');
  });

  it('renders the default square marker for each indicator', () => {
    const { container } = render(<Decorations />);

    const icons = container.querySelectorAll('.ex-decorations-indicator-svg');
    expect(icons).toHaveLength(4);
    expect(icons[0].querySelector('path')).toHaveAttribute('d', 'M0 0h24v24H0z');
  });

  it('renders custom indicator content at each position', () => {
    const { container } = render(
      <Decorations indicator={<span data-testid="marker">Marker</span>} />,
    );

    expect(screen.getAllByTestId('marker')).toHaveLength(4);
    expect(container.querySelector('.ex-decorations-indicator-svg')).not.toBeInTheDocument();
  });

  it('uses the supplied positions', () => {
    const { container } = render(<Decorations positions={['pos-out-top', 'pos-out-end']} />);

    const indicators = container.querySelectorAll('.ex-decorations-indicator');
    expect(indicators).toHaveLength(2);
    expect(indicators[0]).toHaveClass('pos-out-top');
    expect(indicators[1]).toHaveClass('pos-out-end');
  });

  it('renders custom indicator children instead of generated indicators', () => {
    const { container } = render(
      <Decorations
        indicator={<span data-testid="unused-marker">Unused</span>}
        positions={['pos-out-top']}
      >
        <Decorations.Indicator className="custom-position">
          <span data-testid="custom-marker">Custom</span>
        </Decorations.Indicator>
      </Decorations>,
    );

    expect(screen.getByTestId('custom-marker')).toBeInTheDocument();
    expect(screen.queryByTestId('unused-marker')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.ex-decorations-indicator')).toHaveLength(1);
    expect(container.querySelector('.ex-decorations-indicator')).toHaveClass('custom-position');
  });

  it('supports custom elements and forwards props', () => {
    render(
      <Decorations
        as="section"
        className="custom-decorations"
        data-testid="decorations"
        id="markers"
      />,
    );

    const decorations = screen.getByTestId('decorations');
    expect(decorations.tagName).toBe('SECTION');
    expect(decorations).toHaveClass('ex-decorations', 'custom-decorations');
    expect(decorations).toHaveAttribute('id', 'markers');
  });

  it('supports custom elements and props on indicators', () => {
    render(
      <Decorations>
        <Decorations.Indicator
          as="span"
          className="custom-indicator"
          data-testid="indicator"
          id="indicator-id"
        >
          Marker
        </Decorations.Indicator>
      </Decorations>,
    );

    const indicator = screen.getByTestId('indicator');
    expect(indicator.tagName).toBe('SPAN');
    expect(indicator).toHaveClass('ex-decorations-indicator', 'custom-indicator');
    expect(indicator).toHaveAttribute('id', 'indicator-id');
  });

  it('preserves display names for debugging', () => {
    expect(Decorations.displayName).toBe('Decorations');
    expect(Decorations.Indicator.displayName).toBe('Decorations.Indicator');
  });
});
