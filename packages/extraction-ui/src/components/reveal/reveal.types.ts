import type { ElementType } from 'react';

import type { ElementProps } from '../element';

export type RevealDirection = 'up' | 'down' | 'left' | 'right';

export type RevealProps<T extends ElementType> = ElementProps<T> & {
  active?: boolean;
  direction?: RevealDirection;
};
