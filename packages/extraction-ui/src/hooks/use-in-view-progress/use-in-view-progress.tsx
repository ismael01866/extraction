'use client';

import { useEffect, useRef } from 'react';

import type { UseInViewProgressOptions } from './use-in-view-progress.types';

const MILLISECONDS_PER_SECOND = 1000;
const PROGRESS_SETTLE_EPSILON = 0.0005;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const toRatio = (value: string) => {
  if (value === 'top') return 0;
  if (value === 'center') return 0.5;
  if (value === 'bottom') return 1;

  return value.endsWith('%') ? parseFloat(value) / 100 : null;
};

const toPx = (value: string, size: number) => {
  const ratio = toRatio(value);
  return ratio === null ? parseFloat(value) : ratio * size;
};

const triggerTop = (spec: string, height: number, viewport: number) => {
  const [element, view] = spec.split(' ');

  return toPx(view, viewport) - toPx(element, height);
};

export const useInViewProgress = ({
  ref,
  enabled = true,
  end = 'bottom top',
  reducedMotion = 1,
  smooth = 0,
  start = 'top bottom',
  onEnter,
  onLeave,
  onEnterBack,
  onLeaveBack,
  onProgress,
}: UseInViewProgressOptions) => {
  const progressRef = useRef(onProgress);
  const callbacksRef = useRef({
    onEnter,
    onLeave,
    onEnterBack,
    onLeaveBack,
  });

  const previousRef = useRef<number | null>(null);

  progressRef.current = onProgress;
  callbacksRef.current = {
    onEnter,
    onLeave,
    onEnterBack,
    onLeaveBack,
  };

  useEffect(() => {
    let raw = 0;
    let target = 0;
    let current = 0;
    let frame = 0;
    let measurementFrame = 0;
    let last = 0;
    let first = true;

    const isReduced = () => {
      if (reducedMotion === false) return false;

      const value = getComputedStyle(document.documentElement).getPropertyValue(
        '--ex-in-view-progress-reduced-motion',
      );

      return parseFloat(value) > 0;
    };

    const emit = () => {
      const el = ref.current;
      if (el) progressRef.current?.(current, el);
    };

    const measure = (reduced: boolean) => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewport = window.innerHeight;

      const from = triggerTop(start, rect.height, viewport);
      const to = triggerTop(end, rect.height, viewport);

      raw = from === to ? Number(rect.top <= from) : clamp((from - rect.top) / (from - to));

      target = reduced ? (reducedMotion as number) : raw;

      const previous = previousRef.current;
      const callbacks = callbacksRef.current;

      if (previous !== null) {
        if (previous <= 0 && raw > 0) callbacks.onEnter?.(el);
        if (previous < 1 && raw >= 1) callbacks.onLeave?.(el);
        if (previous >= 1 && raw < 1) callbacks.onEnterBack?.(el);
        if (previous > 0 && raw <= 0) callbacks.onLeaveBack?.(el);
      }

      previousRef.current = raw;
    };

    const jump = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      current = target;
      emit();
    };

    const tick = (now: number) => {
      const delta = Math.max(0, (now - last) / MILLISECONDS_PER_SECOND);
      last = now;

      current += (target - current) * (1 - Math.exp(-delta / smooth));

      if (Math.abs(target - current) < PROGRESS_SETTLE_EPSILON) {
        current = target;
      }

      emit();

      frame = current === target ? 0 : requestAnimationFrame(tick);
    };

    const update = () => {
      const reduced = isReduced();
      measure(reduced);

      if (!smooth || first || reduced) {
        first = false;
        jump();
        return;
      }

      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const scheduleUpdate = () => {
      if (measurementFrame) return;
      measurementFrame = requestAnimationFrame(() => {
        measurementFrame = 0;
        update();
      });
    };

    if (!enabled) {
      measure(isReduced());
      jump();
      return;
    }

    update();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;

    if (observer) {
      if (ref.current) observer.observe(ref.current);
      observer.observe(document.body);
    }

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measurementFrame);
      observer?.disconnect();

      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [ref, enabled, start, end, smooth, reducedMotion]);
};
