import { describe, expect, it, vi } from 'vitest';

import { mergeRefs } from './mergeRefs';

describe('mergeRefs', () => {
  it('assigns a node to object and callback refs', () => {
    const node = document.createElement('div');
    const objectRef = { current: null as HTMLDivElement | null };
    const callbackRef = vi.fn();

    mergeRefs<HTMLDivElement>(objectRef, callbackRef)(node);

    expect(objectRef.current).toBe(node);
    expect(callbackRef).toHaveBeenCalledWith(node);
  });

  it('clears refs when called with null', () => {
    const objectRef = { current: document.createElement('div') as HTMLDivElement | null };
    const callbackRef = vi.fn();

    mergeRefs<HTMLDivElement>(objectRef, callbackRef)(null);

    expect(objectRef.current).toBeNull();
    expect(callbackRef).toHaveBeenCalledWith(null);
  });

  it('skips undefined refs', () => {
    const node = document.createElement('div');

    expect(() => mergeRefs<HTMLDivElement>(undefined)(node)).not.toThrow();
  });
});
