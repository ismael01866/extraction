import type { ElementType } from 'react';

import type { ElementProps } from '../element';
import type { ImageProps } from '../image';
import type { effects } from './effects';

type EffectRegistry = typeof effects;

export type WebGlEffectConfig = {
  [K in keyof EffectRegistry]: { type: K } & Partial<
    Record<keyof EffectRegistry[K]['defaults'], number>
  >;
}[keyof EffectRegistry];

export type WebGlRootProps<T extends ElementType = 'div'> = ElementProps<T>;

export type WebGlCanvasProps = Omit<ElementProps<'canvas'>, 'as' | 'children'>;

export type WebGlImageProps = Omit<ImageProps<'img'>, 'as' | 'children'> & {
  effect: WebGlEffectConfig[];
};

export type WebGlTextProps<T extends ElementType = 'div'> = Omit<ElementProps<T>, 'children'> & {
  effect: WebGlEffectConfig[];
};
