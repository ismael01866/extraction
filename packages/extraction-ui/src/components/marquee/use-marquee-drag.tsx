import { RefObject, useCallback, useRef } from 'react';

import { useDragMomentum } from '../../hooks';
import { prefersReducedMotion } from '../../utils';

const wrapOffset = (offset: number, loopSize: number) => {
  if (loopSize <= 0) return 0;
  return -(((-offset % loopSize) + loopSize) % loopSize);
};

export const useMarqueeDrag = (
  trackRef: RefObject<HTMLElement | null>,
  {
    orientation,
    enabled,
    friction,
    minVelocity,
  }: {
    orientation: 'horizontal' | 'vertical';
    enabled: boolean;
    friction?: number;
    minVelocity?: number;
  },
) => {
  const keyboardOffset = useRef<number | null>(null);
  const getLoopSize = useCallback(
    (el: HTMLElement) => {
      const styles = getComputedStyle(el);

      const gap =
        orientation === 'horizontal'
          ? Number.parseFloat(styles.columnGap) || 0
          : Number.parseFloat(styles.rowGap) || 0;

      const size = orientation === 'horizontal' ? el.scrollWidth : el.scrollHeight;

      return size / 2 + gap / 2;
    },
    [orientation],
  );

  const applyWrappedOffset = useCallback(
    (el: HTMLElement, offset: number, axis: 'horizontal' | 'vertical') => {
      const loopSize = getLoopSize(el);
      const wrapped = wrapOffset(offset, loopSize);

      el.style.transform =
        axis === 'horizontal'
          ? `translate3d(${wrapped}px, 0, 0)`
          : `translate3d(0, ${wrapped}px, 0)`;
    },
    [getLoopSize],
  );

  const resync = useCallback(
    (el: HTMLElement, offset: number) => {
      if (prefersReducedMotion()) {
        el.style.animationName = '';
        el.style.animationDelay = '';
        el.style.animationPlayState = '';
        return;
      }

      const styles = getComputedStyle(el);

      const gap =
        orientation === 'horizontal'
          ? Number.parseFloat(styles.columnGap) || 0
          : Number.parseFloat(styles.rowGap) || 0;

      const size = orientation === 'horizontal' ? el.scrollWidth : el.scrollHeight;
      const loopSize = size / 2 + gap / 2;

      if (loopSize <= 0) {
        el.style.animationName = '';
        el.style.transform = '';
        el.style.animationPlayState = '';
        return;
      }

      let progress = (((-offset % loopSize) + loopSize) % loopSize) / loopSize;

      if (styles.animationDirection === 'reverse') {
        progress = 1 - progress;
      }

      const duration = Number.parseFloat(styles.animationDuration) * 1000;

      el.style.animationName = 'none';
      el.style.transform = '';

      void el.offsetWidth;

      el.style.animationName = '';
      el.style.animationDelay = `-${progress * duration}ms`;
      el.style.animationPlayState = 'running';
    },
    [orientation],
  );

  const onDragStart = useCallback((el: HTMLElement) => {
    keyboardOffset.current = null;
    el.style.animationName = 'none';
    el.style.animationPlayState = 'paused';
  }, []);

  const moveBy = useCallback(
    (delta: number) => {
      const el = trackRef.current;
      if (!enabled || !el) return;

      if (keyboardOffset.current === null) {
        const transform = getComputedStyle(el).transform;
        const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
        keyboardOffset.current = orientation === 'horizontal' ? matrix.m41 : matrix.m42;
        el.style.animationName = 'none';
        el.style.animationPlayState = 'paused';
      }

      keyboardOffset.current += delta;
      applyWrappedOffset(el, keyboardOffset.current, orientation);
    },
    [applyWrappedOffset, enabled, orientation, trackRef],
  );

  const finishKeyboardMove = useCallback(() => {
    const el = trackRef.current;
    if (el && keyboardOffset.current !== null) {
      resync(el, keyboardOffset.current);
      keyboardOffset.current = null;
    }
  }, [resync, trackRef]);

  const handlers = useDragMomentum(trackRef, {
    axis: orientation,
    enabled,
    friction,
    minVelocity,
    applyOffset: applyWrappedOffset,
    onDragStart,
    onSettle: resync,
  });

  return { ...handlers, moveBy, finishKeyboardMove };
};
