import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Password } from './index';

describe('Password', () => {
  it('renders a password input and toggles its visibility', () => {
    render(
      <Password>
        <Password.Input aria-label="Password" />
        <Password.Toggle aria-label="Toggle password">Toggle</Password.Toggle>
      </Password>,
    );

    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocapitalize', 'none');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle password' }));

    expect(input).toHaveAttribute('type', 'text');
  });

  it('supports custom input and container attributes', () => {
    render(
      <Password id="password-field">
        <Password.Input as="textarea" aria-label="Secret" />
      </Password>,
    );

    expect(screen.getByLabelText('Secret').tagName).toBe('TEXTAREA');
    expect(document.getElementById('password-field')).toHaveClass('ex-password');
  });
});
