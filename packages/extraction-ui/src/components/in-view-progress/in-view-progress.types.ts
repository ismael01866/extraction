import type { ElementType } from 'react';

import type { UseInViewProgressOptions } from '../../hooks';
import { ElementProps } from '../element';

export type InViewProgressRange = readonly [number, number, number?, number?];
export type InViewProgressCSSRange = readonly [number | string, number | string, number?, number?];

export type InViewProgressEaseFunction = (progress: number) => number;
export type InViewProgressEase =
  'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | InViewProgressEaseFunction;

export type InViewProgressProps<T extends ElementType> = ElementProps<T> & {
  ease?: InViewProgressEase;
  end?: UseInViewProgressOptions['end'];
  reducedMotion?: number | false;
  rootMargin?: string;
  smooth?: number;
  start?: UseInViewProgressOptions['start'];
  vars?: Record<string, InViewProgressCSSRange>;
  onEnter?: (element: HTMLElement) => void;
  onEnterBack?: (element: HTMLElement) => void;
  onLeave?: (element: HTMLElement) => void;
  onLeaveBack?: (element: HTMLElement) => void;
  onProgress?: (progress: number, element: HTMLElement) => void;
};
