import { ElementType } from 'react';

import { ElementProps } from '../element';

export type SplitTextProps<T extends ElementType> = ElementProps<T> & {
  by?: 'letter' | 'word' | 'line';
};
