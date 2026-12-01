import type { RefObject } from 'react';

type ScrollAnchor = 'top' | 'center' | 'bottom' | `${number}%` | `${number}`;
type ScrollPosition = `${ScrollAnchor} ${ScrollAnchor}`;

type ProgressCallback = (progress: number, element: HTMLElement) => void;
type ProgressEventCallback = (element: HTMLElement) => void;

export type UseInViewProgressOptions = {
  enabled?: boolean;
  end?: ScrollPosition;
  reducedMotion?: number | false;
  ref: RefObject<HTMLElement | null>;
  smooth?: number;
  start?: ScrollPosition;
  onProgress?: ProgressCallback;
  onEnter?: ProgressEventCallback;
  onLeave?: ProgressEventCallback;
  onEnterBack?: ProgressEventCallback;
  onLeaveBack?: ProgressEventCallback;
};
