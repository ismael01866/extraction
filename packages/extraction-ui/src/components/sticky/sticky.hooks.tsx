'use client';

import { useEffect, useRef, useState } from 'react';

export const useStuck = <T extends HTMLElement>(
  onStuckChange?: (stuck: boolean) => void,
  root?: Element | Document | null,
) => {
  const elRef = useRef<T>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const callbackRef = useRef(onStuckChange);

  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    callbackRef.current = onStuckChange;
  }, [onStuckChange]);

  useEffect(() => {
    const element = elRef.current;
    const sentinel = sentinelRef.current;

    if (!element || !sentinel) return;

    let observer: IntersectionObserver | undefined;
    let previousTop: number | undefined;

    const updateObserver = () => {
      const computedStyle = getComputedStyle(element);
      const top = parseFloat(computedStyle.top) || 0;

      if (top === previousTop) return;
      previousTop = top;

      observer?.disconnect();

      observer = new IntersectionObserver(
        ([entry]) => {
          const boundary =
            entry.rootBounds?.top ??
            (root instanceof Element ? root.getBoundingClientRect().top : 0) + top;

          const nextStuck = !entry.isIntersecting && entry.boundingClientRect.bottom <= boundary;
          setStuck(nextStuck);
        },
        {
          root: root ?? null,
          rootMargin: `-${top}px 0px 0px 0px`,
          threshold: 0,
        },
      );

      observer.observe(sentinel);
    };

    updateObserver();

    const mutationObserver = new MutationObserver(updateObserver);

    let ancestor: HTMLElement | null = element;

    while (ancestor) {
      mutationObserver.observe(ancestor, {
        attributes: true,
        attributeFilter: ['class', 'style'],
      });

      ancestor = ancestor.parentElement;
    }

    const resizeObserver = new ResizeObserver(updateObserver);
    resizeObserver.observe(element);

    if (root instanceof Element) {
      resizeObserver.observe(root);
    }

    window.addEventListener('resize', updateObserver);

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      resizeObserver.disconnect();

      window.removeEventListener('resize', updateObserver);
    };
  }, [root]);

  useEffect(() => {
    const element = elRef.current;

    if (!element) return;

    element.dataset.stuck = String(stuck);
    callbackRef.current?.(stuck);
  }, [stuck]);

  return {
    elRef,
    sentinelRef,
    stuck,
  };
};
