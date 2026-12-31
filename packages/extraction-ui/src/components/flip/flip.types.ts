import type { ElementType } from 'react';

import type { ElementProps } from '../element';

export type FlipDirection = 'horizontal' | 'vertical';

export type FlipProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & {
  active?: boolean;
  direction?: FlipDirection;
};
export type FlipFaceProps<T extends ElementType> = ElementProps<T>;
