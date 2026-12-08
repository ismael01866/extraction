import type { ElementType, ReactElement } from 'react';

import type { ElementProps } from '../element';
import type { effects } from './effects';

type EffectRegistry = typeof effects;

export type WebGlEffectConfig = {
  [K in keyof EffectRegistry]: { type: K } & Partial<
    Record<keyof EffectRegistry[K]['defaults'], number>
  >;
}[keyof EffectRegistry];

export type WebGlRootProps<T extends ElementType = 'div'> = ElementProps<T>;

export type WebGlEffectProps = {
  children: ReactElement;
  effect: WebGlEffectConfig[];
};
