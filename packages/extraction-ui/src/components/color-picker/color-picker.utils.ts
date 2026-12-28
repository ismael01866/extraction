export type ColorFormat = 'hex' | 'rgb' | 'hsl';

export type HSVA = { h: number; s: number; v: number; a: number };

const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));
const round = (value: number, precision = 0) => Number(value.toFixed(precision));

export const parseColor = (input: string): HSVA | null => {
  const text = input.trim();
  const hex = /^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.exec(text);
  if (hex) {
    const digits = hex[1].length <= 4 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    const channels = digits.match(/../g)!.map((c) => parseInt(c, 16) / 255);
    return rgbToHsv(channels[0], channels[1], channels[2], channels[3] ?? 1);
  }

  const functional =
    /^(rgb|hsl)a?\(\s*([\d.+-]+)(%?)\s*,\s*([\d.+-]+)(%?)\s*,\s*([\d.+-]+)(%?)(?:\s*,\s*([\d.+-]+)(%?))?\s*\)$/i.exec(
      text,
    );
  if (!functional) return null;
  const [, kind, x, xp, y, yp, z, zp, alpha, ap] = functional;
  const values = [x, y, z, alpha ?? '1'].map(Number);
  if (values.some((v) => !Number.isFinite(v))) return null;
  const [first, second, third, opacity] = values;
  if (opacity < 0 || opacity > (ap ? 100 : 1)) return null;
  const a = ap ? opacity / 100 : opacity;

  if (kind.toLowerCase() === 'rgb') {
    if ([first, second, third].some((v, i) => v < 0 || v > ([xp, yp, zp][i] ? 100 : 255)))
      return null;
    return rgbToHsv(
      first / (xp ? 100 : 255),
      second / (yp ? 100 : 255),
      third / (zp ? 100 : 255),
      a,
    );
  }
  if (xp || !yp || !zp || second < 0 || second > 100 || third < 0 || third > 100) return null;
  const h = ((first % 360) + 360) % 360;
  const s = second / 100;
  const l = third / 100;
  const v = l + s * Math.min(l, 1 - l);
  return { h, s: v === 0 ? 0 : 2 * (1 - l / v), v, a };
};

const rgbToHsv = (r: number, g: number, b: number, a: number): HSVA => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max, a };
};

const hsvToRgb = ({ h, s, v }: HSVA) => {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const sector = Math.floor((((h % 360) + 360) % 360) / 60);
  const channels = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][sector];
  return channels.map((channel) => channel + m);
};

export const formatColor = (color: HSVA, format: ColorFormat = 'hex'): string => {
  const [r, g, b] = hsvToRgb(color);
  const a = round(clamp(color.a), 3);
  if (format === 'hex') {
    const bytes = [r, g, b, ...(a < 1 ? [a] : [])];
    return (
      '#' +
      bytes
        .map((v) =>
          Math.round(clamp(v) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  if (format === 'rgb') {
    const channels = [r, g, b].map((v) => Math.round(v * 255)).join(', ');
    return a < 1 ? `rgba(${channels}, ${a})` : `rgb(${channels})`;
  }
  const l = color.v * (1 - color.s / 2);
  const s = l === 0 || l === 1 ? 0 : (color.v - l) / Math.min(l, 1 - l);
  const channels = `${round(color.h % 360)}, ${round(s * 100)}%, ${round(l * 100)}%`;
  return a < 1 ? `hsla(${channels}, ${a})` : `hsl(${channels})`;
};
