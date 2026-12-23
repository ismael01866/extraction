import React from 'react';

import { ToggleGroupItem, ToggleGroupRoot } from './toggle-group';

import { render } from '@testing-library/react';

describe('ToggleGroupRoot', () => {
  it('renders default div and class', () => {
    render(<ToggleGroupRoot type="single">Group</ToggleGroupRoot>);
    const el = document.querySelector('.ex-toggle-group');
    expect(el).toBeInTheDocument();
    expect(el?.tagName).toBe('DIV');
    expect(el).toHaveClass('ex-toggle-group');
  });

  it('does not submit its value when disabled', () => {
    const { container } = render(
      <form>
        <ToggleGroupRoot type="single" name="choice" defaultValue="one" disabled>
          <ToggleGroupItem value="one">One</ToggleGroupItem>
        </ToggleGroupRoot>
      </form>,
    );
    const input = container.querySelector('input[type="hidden"][name="choice"]');
    const form = container.querySelector('form')!;

    expect(input).toBeDisabled();
    expect(new FormData(form).get('choice')).toBeNull();
  });
});

describe('ToggleGroupItem', () => {
  it('renders as item inside group with class', () => {
    render(
      <ToggleGroupRoot type="single">
        <ToggleGroupItem value="item1">Item</ToggleGroupItem>
      </ToggleGroupRoot>,
    );

    const el = document.querySelector('.ex-toggle-group-item');
    expect(el).toBeInTheDocument();
    expect(el?.tagName).toBe('DIV');
    expect(el).toHaveClass('ex-toggle-group-item');
  });
});
