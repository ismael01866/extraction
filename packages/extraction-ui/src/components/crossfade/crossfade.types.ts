import type { ElementType } from 'react';

import type { ElementProps } from '../element';

export type CrossfadeProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & {
  active?: boolean;
};

export type CrossfadeItemProps<T extends ElementType> = ElementProps<T>;
