'use client';

import { useEffect, useRef, useState } from 'react';

import { UseInViewOptions } from './use-in-view.types';

export const useInView = <T extends Element = HTMLElement>(options: UseInViewOptions) => {
  const { root, rootMargin, threshold, once = false, initialInView = false } = options;

  const ref = useRef<T>(null);
  const hasEntered = useRef(false);

  const [isInView, setIsInView] = useState(initialInView);
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);

  const thresholdKey = Array.isArray(threshold) ? threshold.join(',') : threshold;

  useEffect(() => {
    const target = ref.current;

    if (!target || (once && hasEntered.current)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];

        setEntry(latest);

        if (once && (hasEntered.current || entries.some((entry) => entry.isIntersecting))) {
          hasEntered.current = true;
          setIsInView(true);
          observer.disconnect();
          return;
        }

        setIsInView(latest.isIntersecting);
      },
      { root, rootMargin, threshold },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [root, rootMargin, thresholdKey, once]);

  return { ref, isInView, entry };
};
