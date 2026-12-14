import type { ElementType, ReactElement } from 'react';

import type { ElementProps } from '../element';
import type { WebGlEffectConfig } from './effects/effects.types';

export type { WebGlEffectConfig } from './effects/effects.types';

type WebGlMediaProps = {
  effect: WebGlEffectConfig[];
};

type WebGlElementProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & WebGlMediaProps;

export type WebGlRootProps<T extends ElementType = 'div'> = ElementProps<T>;
export type WebGlCanvasProps = Omit<ElementProps<'canvas'>, 'as' | 'children'>;

export type WebGlTextProps<T extends ElementType = 'div'> = WebGlElementProps<T>;
export type WebGlImageProps<T extends ElementType = 'div'> = WebGlElementProps<T> & {
  children: ReactElement;
};

export type WebGlContainerProps<T extends ElementType = 'div'> = WebGlElementProps<T>;
