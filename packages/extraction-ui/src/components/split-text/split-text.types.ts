import type { ElementType } from 'react';

import type { ElementProps } from '../element';

export type SplitTextMode = 'letter' | 'word' | 'line';

export type SplitTextProps<T extends ElementType> = ElementProps<T> & {
  by?: SplitTextMode;
  splitClassName?: string;
};
