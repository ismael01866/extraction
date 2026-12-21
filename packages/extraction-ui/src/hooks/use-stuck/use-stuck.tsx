'use client';

import { useEffect, useRef, useState } from 'react';

import { UseStuckCallback } from './use-stuck.types';

export const useStuck = <T extends HTMLElement>(
  onStuckChange?: UseStuckCallback,
  root?: Element | Document | null,
) => {
  const elRef = useRef<T>(null);
  const callbackRef = useRef(onStuckChange);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    callbackRef.current = onStuckChange;
  }, [onStuckChange]);

  useEffect(() => {
    const element = elRef.current;

    if (!element) return;

    let observer: IntersectionObserver | undefined;
    let previousTop: number | undefined;

    const observe = () => {
      const top = parseFloat(getComputedStyle(element).top) || 0;

      if (top === previousTop) return;
      previousTop = top;

      observer?.disconnect();

      observer = new IntersectionObserver(
        ([entry]) => {
          const line =
            entry.rootBounds?.top ??
            (root instanceof Element ? root.getBoundingClientRect().top : 0) + top + 1;
          setStuck(entry.intersectionRatio < 1 && entry.boundingClientRect.top <= line);
        },
        { root: root ?? null, rootMargin: `-${top + 1}px 0px 0px 0px`, threshold: [1] },
      );

      observer.observe(element);
    };

    observe();
    const mutationObserver = new MutationObserver(observe);
    let ancestor: HTMLElement | null = element;
    while (ancestor) {
      mutationObserver.observe(ancestor, {
        attributes: true,
        attributeFilter: ['class', 'style'],
      });
      ancestor = ancestor.parentElement;
    }

    const resizeObserver = new ResizeObserver(observe);
    resizeObserver.observe(element);
    if (root instanceof Element) resizeObserver.observe(root);
    window.addEventListener('resize', observe);

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [root]);

  useEffect(() => {
    const element = elRef.current;
    if (!element) return;

    element.dataset.stuck = String(stuck);
    callbackRef.current?.(stuck);
  }, [stuck]);

  return { elRef, stuck };
};