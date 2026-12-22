import { describe, expect, it, vi } from 'vitest';

import { observeStickyAncestors } from './observe-sticky-ancestors';

describe('sticky ancestor observation', () => {
  it('shares ancestor observation and removes subscriptions independently', async () => {
    const parent = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');
    parent.append(first, second);

    const observe = vi.spyOn(MutationObserver.prototype, 'observe');
    const firstChange = vi.fn();
    const secondChange = vi.fn();
    const stopFirst = observeStickyAncestors(first, firstChange);
    const stopSecond = observeStickyAncestors(second, secondChange);

    expect(observe.mock.calls.filter(([node]) => node === parent)).toHaveLength(1);
    parent.className = 'changed';
    parent.style.color = 'red';
    await Promise.resolve();
    expect(firstChange).toHaveBeenCalledTimes(1);
    expect(secondChange).toHaveBeenCalledTimes(1);

    stopFirst();
    parent.className = 'changed-again';
    await Promise.resolve();
    expect(firstChange).toHaveBeenCalledTimes(1);
    expect(secondChange).toHaveBeenCalledTimes(2);

    stopSecond();
    observe.mockRestore();
  });
});
