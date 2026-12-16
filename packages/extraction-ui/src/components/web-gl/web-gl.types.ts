import type { ElementType } from 'react';

import type { ElementProps } from '../element';
import type { WebGLEffectConfig } from './effects/effects.types';

export type { WebGLEffectConfig } from './effects/effects.types';

type WebGLMediaProps = {
  effect?: WebGLEffectConfig[];
};

type WebGLTextElementProps<T extends ElementType> = ElementProps<T> & WebGLMediaProps;
type WebGLFillElementProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> &
  WebGLMediaProps;

export type WebGLRootProps<T extends ElementType = 'div'> = ElementProps<T>;
export type WebGLCanvasProps = Omit<ElementProps<'canvas'>, 'as' | 'asChild' | 'children'>;

export type WebGLTextProps<T extends ElementType = 'div'> = WebGLTextElementProps<T>;
export type WebGLImageProps = Omit<
  ElementProps<'img'>,
  'as' | 'asChild' | 'children'
> &
  WebGLMediaProps;
export type WebGLEffectProps = Omit<
  ElementProps<'div'>,
  'as' | 'asChild' | 'children'
> &
  WebGLMediaProps;

export type WebGLFillProps<T extends ElementType = 'div'> = WebGLFillElementProps<T>;
