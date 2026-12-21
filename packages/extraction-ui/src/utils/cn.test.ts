import { describe, expect, it } from 'vitest';

import { cn } from './cn';

describe('cn', () => {
  it('joins strings, conditional classes, and nested arrays', () => {
    expect(cn('button', { 'is-active': true, hidden: false }, ['rounded', ['shadow']])).toBe(
      'button is-active rounded shadow',
    );
  });

  it('merges conflicting Tailwind classes while preserving unrelated classes', () => {
    expect(cn('p-2 text-sm custom-class', 'p-4 text-lg')).toBe('custom-class p-4 text-lg');
  });

  it('returns an empty string when no classes are provided', () => {
    expect(cn()).toBe('');
  });
});
