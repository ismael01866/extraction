import React from 'react';

import { describe, expect, it } from 'vitest';

import { render, screen } from '@testing-library/react';

import { List } from './index';

describe('List', () => {
  it('renders a list with item classes and content', () => {
    render(
      <List aria-label="Features">
        <List.Item>Fast</List.Item>
        <List.Item>Accessible</List.Item>
      </List>,
    );

    const list = screen.getByRole('list', { name: 'Features' });
    expect(list).toHaveClass('ex-list');
    expect(screen.getByText('Fast').tagName).toBe('LI');
    expect(screen.getByText('Fast')).toHaveClass('ex-list-item');
    expect(screen.getByText('Accessible')).toBeInTheDocument();
  });

  it('supports custom root and item elements', () => {
    render(
      <List as="ol" data-testid="list">
        <List.Item as="div">Item</List.Item>
      </List>,
    );

    expect(screen.getByTestId('list').tagName).toBe('OL');
    expect(screen.getByText('Item').tagName).toBe('DIV');
  });
});
