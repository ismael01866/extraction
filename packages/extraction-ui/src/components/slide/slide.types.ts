import type { ElementType } from 'react';

import type { ElementProps } from '../element';

export type SlideDirection = 'up' | 'down' | 'left' | 'right';
export type SlideProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & {
  active?: boolean;
  direction?: SlideDirection;
};
export type SlideItemProps<T extends ElementType> = ElementProps<T> & { side?: 0 | 1 };
