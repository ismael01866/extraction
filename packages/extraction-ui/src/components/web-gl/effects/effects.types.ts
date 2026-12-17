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

type FillCycleEffect = {
  type: 'fill-cycle';
  colors?: string[] | 'source';
} & NumericOptions<'fill-cycle'>;

type FillMeshEffect = {
  type: 'fill-mesh';
  colors?: string[] | 'source';
} & NumericOptions<'fill-mesh'>;

type FillPlasmaEffect = {
  type: 'fill-plasma';
  colors?: string[] | 'source';
} & NumericOptions<'fill-plasma'>;

type FillRipplesEffect = {
  type: 'fill-ripples';
  colors?: string[] | 'source';
} & NumericOptions<'fill-ripples'>;

type FillSpiralEffect = {
  type: 'fill-spiral';
  colors?: string[] | 'source';
} & NumericOptions<'fill-spiral'>;

type FillStripesEffect = {
  type: 'fill-stripes';
  colors?: string[] | 'source';
} & NumericOptions<'fill-stripes'>;

type CursorChromaticEffect = {
  type: 'cursor-chromatic';
} & NumericOptions<'cursor-chromatic'>;

type CursorDitherEffect = {
  type: 'cursor-dither';
} & Omit<NumericOptions<'cursor-dither'>, 'color'> & {
    color?: string;
  };

type CursorFlowEffect = {
  type: 'cursor-flow';
  colors?: string[] | 'source';
} & NumericOptions<'cursor-flow'>;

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

type CursorShatterEffect = {
  type: 'cursor-shatter';
  edges?: 'clamp' | 'wrap' | 'mirror';
} & Omit<NumericOptions<'cursor-shatter'>, 'edges'>;

export type WebGLEffectConfig =
  | BgChromaticEffect
  | FilterDitherEffect
  | BgFlowEffect
  | FillCycleEffect
  | FillMeshEffect
  | FillPlasmaEffect
  | FillRipplesEffect
  | FillSpiralEffect
  | FillStripesEffect
  | FilterGlitchEffect
  | FilterHalftoneEffect
  | DistortionWaveEffect
  | CursorChromaticEffect
  | CursorDitherEffect
  | CursorFlowEffect
  | CursorGlitchEffect
  | CursorHalftoneEffect
  | CursorLensEffect
  | CursorLiquidEffect
  | CursorPixelEffect
  | CursorRippleEffect
  | CursorShatterEffect;
