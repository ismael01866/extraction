import React from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PinInput } from './index';

describe('PinInput', () => {
  it('renders the PIN field with the default class and autocapitalize behavior', () => {
    render(
      <PinInput aria-label="PIN">
        <PinInput.Field aria-label="PIN entry" />
      </PinInput>,
    );

    const field = screen.getByLabelText('PIN entry');
    expect(field).toHaveClass('ex-pin-input-field');
    expect(field).toHaveAttribute('autocapitalize', 'none');
    expect(field.tagName).toBe('INPUT');
  });

  it('applies disabled state to the root and input', () => {
    render(
      <PinInput disabled data-disabled="false" data-testid="pin-input">
        <PinInput.Field aria-label="PIN entry" />
      </PinInput>,
    );

    expect(screen.getByTestId('pin-input')).toHaveAttribute('data-disabled');
    expect(screen.getByLabelText('PIN entry')).toBeDisabled();
  });
});
