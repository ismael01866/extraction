import type { effects } from './index';

type NumericOptions<K extends keyof typeof effects> = Partial<
  Record<keyof (typeof effects)[K]['defaults'], number>
>;

type BgChromaticEffect = {
  type: 'color-chromatic';
} & NumericOptions<'color-chromatic'>;

type FilterGlitchEffect = {
  type: 'filter-glitch';
} & NumericOptions<'filter-glitch'>;

type FilterHalftoneEffect = {
  type: 'filter-halftone';
} & NumericOptions<'filter-halftone'>;

type DistortionWaveEffect = {
  type: 'distortion-wave';
  waveform?: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'bounce';
} & Omit<NumericOptions<'distortion-wave'>, 'waveform'>;

type FilterDitherEffect = {
  type: 'filter-dither';
} & NumericOptions<'filter-dither'> & {
    colors?: string[] | 'source';
  };

type BgFlowEffect = {
  type: 'fill-flow';
} & NumericOptions<'fill-flow'> & {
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
  edges?: 'clamp' | 'wrap' | 'mirror';
} & Omit<NumericOptions<'cursor-lens'>, 'edges'>;

type CursorLiquidEffect = {
  type: 'cursor-liquid';
  edges?: 'clamp' | 'wrap' | 'mirror';
} & Omit<NumericOptions<'cursor-liquid'>, 'edges'>;

type CursorPixelEffect = {
  type: 'cursor-pixel';
  edges?: 'clamp' | 'wrap' | 'mirror';
} & Omit<NumericOptions<'cursor-pixel'>, 'edges'>;

type CursorRippleEffect = {
  type: 'cursor-ripple';
  edges?: 'clamp' | 'wrap' | 'mirror';
} & Omit<NumericOptions<'cursor-ripple'>, 'edges'>;

export type WebGLEffectConfig =
  | BgChromaticEffect
  | FilterDitherEffect
  | BgFlowEffect
  | FilterGlitchEffect
  | FilterHalftoneEffect
  | DistortionWaveEffect
  | CursorChromaticEffect
  | CursorDitherEffect
  | CursorGlitchEffect
  | CursorHalftoneEffect
  | CursorLensEffect
  | CursorLiquidEffect
  | CursorPixelEffect
  | CursorRippleEffect;
