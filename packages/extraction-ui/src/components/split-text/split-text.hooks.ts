'use client';

import { useEffect, useState } from 'react';
import type { DependencyList, RefObject } from 'react';

import {
  SplitTextMeasurements,
  areMeasurementsEqual,
  measureSplitText,
} from './split-text.measurement';
import type { SplitTextMode } from './split-text.types';

export const useSplitTextMeasurements = (
  rootRef: RefObject<HTMLElement | null>,
  by: SplitTextMode,
  dependencies: DependencyList,
): SplitTextMeasurements => {
  const [measurements, setMeasurements] = useState<SplitTextMeasurements>({});

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let frame = 0;
    let disposed = false;

    const measure = () => {
      if (disposed) return;

      const next = measureSplitText(root, by);
      setMeasurements((previous) => (areMeasurementsEqual(previous, next) ? previous : next));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(root);

    window.addEventListener('resize', schedule);
    document.fonts?.addEventListener('loadingdone', schedule);

    void document.fonts?.ready.then(schedule);

    return () => {
      disposed = true;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, [by, ...dependencies]);

  return measurements;
};
