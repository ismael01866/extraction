import type { InViewProgressCSSRange, InViewProgressEaseFunction } from './in-view-progress.types';

const remap = (progress: number, inMin: number, inMax: number, outMin: number, outMax: number) => {
  const t = inMax === inMin ? 1 : Math.min((progress - inMin) / (inMax - inMin));
  return outMin + (outMax - outMin) * t;
};

export const interpolateCSS = (range: InViewProgressCSSRange, progress: number) => {
  const to = String(range[1]);
  const from = String(range[0]);

  const unit = from.match(/[a-z%]+$/i)?.[0] ?? to.match(/[a-z%]+$/i)?.[0] ?? '';
  const value = remap(progress, range[2] ?? 0, range[3] ?? 1, parseFloat(from), parseFloat(to));

  return `${value}${unit}`;
};

export const EASINGS: Record<string, InViewProgressEaseFunction> = {
  linear: (t) => t,
  easeIn: (t) => t ** 3,
  easeOut: (t) => 1 - (1 - t) ** 3,
  easeInOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};
