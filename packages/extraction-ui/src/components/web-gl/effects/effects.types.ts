import type { effects } from './index';

type NumericOptions<K extends keyof typeof effects> = Partial<
  Record<keyof (typeof effects)[K]['defaults'], number>
>;

type BgChromaticEffect = {
  type: 'bg-chromatic';
} & NumericOptions<'bg-chromatic'>;

type BgGlitchEffect = {
  type: 'bg-glitch';
} & NumericOptions<'bg-glitch'>;

type BgHalftoneEffect = {
  type: 'bg-halftone';
} & NumericOptions<'bg-halftone'>;

type BgLiquidEffect = {
  type: 'bg-liquid';
} & NumericOptions<'bg-liquid'>;

type BgWaveEffect = {
  type: 'bg-wave';
} & NumericOptions<'bg-wave'>;

type BgDitherEffect = {
  type: 'bg-dither';
} & Omit<NumericOptions<'bg-dither'>, 'bg'> & {
    bg?: string;
    colors?: string[] | 'source';
  };

type BgFlowEffect = {
  type: 'bg-flow';
} & NumericOptions<'bg-flow'> & {
    colors?: string[] | 'source';
  };

type CursorChromaticEffect = {
  type: 'cursor-chromatic';
} & NumericOptions<'cursor-chromatic'>;

type CursorDitherEffect = {
  type: 'cursor-dither';
} & Omit<NumericOptions<'cursor-dither'>, 'color'> & {
    color?: string;
  };

type CursorGlitchEffect = {
  type: 'cursor-glitch';
} & NumericOptions<'cursor-glitch'>;

type CursorHalftoneEffect = {
  type: 'cursor-halftone';
} & NumericOptions<'cursor-halftone'>;

type CursorLensEffect = {
  type: 'cursor-lens';
} & NumericOptions<'cursor-lens'>;

type CursorLiquidEffect = {
  type: 'cursor-liquid';
} & NumericOptions<'cursor-liquid'>;

type CursorPixelEffect = {
  type: 'cursor-pixel';
} & NumericOptions<'cursor-pixel'>;

type CursorRippleEffect = {
  type: 'cursor-ripple';
} & NumericOptions<'cursor-ripple'>;

export type WebGLEffectConfig =
  | BgChromaticEffect
  | BgDitherEffect
  | BgFlowEffect
  | BgGlitchEffect
  | BgHalftoneEffect
  | BgLiquidEffect
  | BgWaveEffect
  | CursorChromaticEffect
  | CursorDitherEffect
  | CursorGlitchEffect
  | CursorHalftoneEffect
  | CursorLensEffect
  | CursorLiquidEffect
  | CursorPixelEffect
  | CursorRippleEffect;
