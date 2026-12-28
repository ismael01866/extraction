import { describe, expect, it } from 'vitest';

import { formatColor, parseColor } from './color-picker.utils';

describe('color conversions', () => {
  it('normalizes short hex and preserves alpha', () => {
    expect(formatColor(parseColor('#f008')!)).toBe('#ff000088');
    expect(formatColor(parseColor('#abc')!)).toBe('#aabbcc');
  });

  it('converts between RGB, HSL and hex', () => {
    const color = parseColor('hsla(120, 100%, 50%, 0.5)')!;
    expect(formatColor(color)).toBe('#00ff0080');
    expect(formatColor(color, 'rgb')).toBe('rgba(0, 255, 0, 0.5)');
    expect(formatColor(parseColor('rgb(0, 0, 255)')!, 'hsl')).toBe('hsl(240, 100%, 50%)');
  });

  it('rejects invalid and out-of-range values', () => {
    for (const value of [
      '',
      '#12',
      '#ggg',
      'rgb(256, 0, 0)',
      'hsl(0, 101%, 0%)',
      'rgba(0, 0, 0, 2)',
    ]) {
      expect(parseColor(value)).toBeNull();
    }
  });
});

