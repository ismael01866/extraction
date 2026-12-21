import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMarqueeDrag } from './use-marquee-drag';

import { act, renderHook } from '@testing-library/react';

describe('marquee keyboard movement', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('moves the track and restores playback when keyboard movement ends', () => {
    vi.stubGlobal('DOMMatrixReadOnly', class {
      m41 = 0;
      m42 = 0;
    });

    const track = document.createElement('div');
    Object.defineProperty(track, 'scrollWidth', { value: 200 });
    track.style.animationDuration = '2s';
    const { result } = renderHook(() =>
      useMarqueeDrag({ current: track }, { orientation: 'horizontal', enabled: true }),
    );

    act(() => result.current.moveBy(-25));
    expect(track.style.transform).toBe('translate3d(-25px, 0, 0)');
    expect(track.style.animationName).toBe('none');

    act(() => result.current.finishKeyboardMove());
    expect(track.style.animationName).toBe('');
    expect(track.style.transform).toBe('');
    expect(track.style.animationDelay).toBe('-500ms');
  });
});
