import type { ElementType } from 'react';

import type { ElementProps } from '../element';
import type { ImageProps } from '../image';
import type { effects } from './effects';

type EffectRegistry = typeof effects;

type EffectOptions<K extends keyof EffectRegistry> = K extends 'dither'
  ? Omit<
      Partial<Record<keyof EffectRegistry[K]['defaults'], number>>,
      'packedColor'
    > & { color?: string }
  : Partial<Record<keyof EffectRegistry[K]['defaults'], number>>;

type LegacyEffectOptions<K extends keyof EffectRegistry> = K extends 'pixel'
  ? { trail?: number }
  : K extends 'ripple'
    ? { decayRate?: number; expandRate?: number }
    : {};

export type WebGlEffectConfig = {
  [K in keyof EffectRegistry]: { type: K } & EffectOptions<K> & LegacyEffectOptions<K>;
}[keyof EffectRegistry];

export type WebGlRootProps<T extends ElementType = 'div'> = ElementProps<T>;

export type WebGlCanvasProps = Omit<ElementProps<'canvas'>, 'as' | 'children'>;

export type WebGlImageProps = Omit<ImageProps<'img'>, 'as' | 'children'> & {
  effect: WebGlEffectConfig[];
};

export type WebGlTextProps<T extends ElementType = 'div'> = Omit<ElementProps<T>, 'children'> & {
  effect: WebGlEffectConfig[];
};
