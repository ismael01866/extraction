import { ElementType } from 'react';

import { ElementProps, MergeElementProps } from '../element';

export type HoverPreviewProps<T extends ElementType> = MergeElementProps<
  ElementProps<T>,
  {
    disabled?: boolean;
    follow?: boolean | 'x' | 'y';
    offset?: { x?: number; y?: number };
    smooth?: number;
  }
>;

export type HoverPreviewContentProps<T extends ElementType> = ElementProps<T>;
