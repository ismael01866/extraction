import type { ElementType } from 'react';

import type { ElementProps } from '../element';
import type { WebGLEffectConfig } from './effects/effects.types';

export type { WebGLEffectConfig } from './effects/effects.types';

type WebGLMediaProps = {
  effect?: WebGLEffectConfig[];
};

type WebGLElementProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & WebGLMediaProps;
type WebGLImageElementProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild' | 'children'> &
  WebGLMediaProps;

export type WebGLRootProps<T extends ElementType = 'div'> = ElementProps<T>;
export type WebGLCanvasProps = Omit<ElementProps<'canvas'>, 'as' | 'children'>;

export type WebGLTextProps<T extends ElementType = 'div'> = WebGLElementProps<T>;
export type WebGLImageProps<T extends ElementType = 'img'> = WebGLImageElementProps<T>;
export type WebGLEffectProps<T extends ElementType = 'div'> = Omit<
  ElementProps<T>,
  'asChild' | 'children'
> &
  WebGLMediaProps;

export type WebGLFillProps<T extends ElementType = 'div'> = WebGLElementProps<T>;
