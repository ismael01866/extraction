import { ElementType, ReactNode } from 'react';

import { ElementProps } from '../element';

export type DecorationsProps<T extends ElementType> = ElementProps<T> & {
  indicator?: ReactNode;
  positions?: string[];
};

export type DecorationsIndicatorProps<T extends ElementType> = ElementProps<T>;
