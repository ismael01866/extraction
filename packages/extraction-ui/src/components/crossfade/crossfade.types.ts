import type { ElementType } from 'react';

import type { MotionItemProps, MotionRootProps } from '../motion-pair/motion-pair';

export type CrossfadeProps<T extends ElementType> = MotionRootProps<T>;
export type CrossfadeItemProps<T extends ElementType> = MotionItemProps<T>;
