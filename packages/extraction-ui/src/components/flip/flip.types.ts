import type { ElementType } from 'react';

import type { FlipAxis, MotionItemProps, MotionRootProps } from '../motion-pair/motion-pair';

export type { FlipAxis };
export type FlipProps<T extends ElementType> = MotionRootProps<T> & { axis?: FlipAxis };
export type FlipFaceProps<T extends ElementType> = MotionItemProps<T>;
