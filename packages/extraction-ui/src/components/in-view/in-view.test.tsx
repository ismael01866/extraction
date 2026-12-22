import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InView } from './index';

type IntersectionEntry = { isIntersecting: boolean };
type IntersectionCallback = (entries: IntersectionEntry[]) => void;

describe('InView', () => {
  let intersectionCallback: IntersectionCallback;

  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(function (callback: IntersectionCallback) {
        intersectionCallback = callback;
        return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('updates its classes and render-prop content when entering view', () => {
    render(
      <InView
        data-testid="in-view"
        inactiveClassName="outside"
        activeClassName="inside"
        initialClassName="starting"
      >
        {({ isInView }) => (isInView ? 'Visible' : 'Not visible')}
      </InView>,
    );

    const element = screen.getByTestId('in-view');
    expect(element).toHaveClass('ex-in-view', 'outside', 'starting');
    expect(screen.getByText('Not visible')).toBeInTheDocument();

    act(() => {
      intersectionCallback([{ isIntersecting: true }]);
    });

    expect(element).toHaveClass('inside', 'starting');
    expect(screen.getByText('Visible')).toBeInTheDocument();
  });

  it('forwards transition events and removes the initial class when its transition ends', () => {
    const onTransitionEnd = vi.fn();
    render(
      <InView
        initialInView
        initialClassName="starting"
        onTransitionEnd={onTransitionEnd}
        data-testid="in-view"
      >
        Content
      </InView>,
    );

    const element = screen.getByTestId('in-view');
    expect(element).toHaveClass('starting');

    fireEvent.transitionEnd(element);

    expect(onTransitionEnd).toHaveBeenCalledOnce();
    expect(element).not.toHaveClass('starting');
  });
});
