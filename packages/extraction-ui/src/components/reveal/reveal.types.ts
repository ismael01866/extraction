import type { ElementType } from 'react';

import type { UseInViewOptions } from '../../hooks';
import type { ElementProps } from '../element';
import type { SlideDirection } from '../motion-pair/motion-pair';

export type RevealProps<T extends ElementType> = ElementProps<T> & UseInViewOptions & {
  active?: boolean;
  direction?: SlideDirection;
};
