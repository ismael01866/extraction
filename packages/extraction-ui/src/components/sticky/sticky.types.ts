import { ElementType } from 'react';

import { ElementProps } from '../element';

export type StickyProps<T extends ElementType> = ElementProps<T> & {
  root?: Element | Document | null;
  onStuckChange?: (stuck: boolean) => void;
};
