'use client';

import React, { ElementType, useLayoutEffect, useMemo, useRef, useState } from 'react';

import './decorative-pattern.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { DecorativePatternProps } from './decorative-pattern.types';

export const DecorativePattern = <T extends ElementType = 'div'>(
  props: DecorativePatternProps<T>,
) => {
  const { as = 'div', children, ref: forwardedRef, ...rest } = props;

  const ref = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(ref, forwardedRef), [forwardedRef]);
  const [count, setCount] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    const first = el?.firstElementChild;

    if (!el || !first) return;

    const observer = new ResizeObserver(() => {
      const { width, height } = first.getBoundingClientRect();

      if (!width || !height) return;

      const style = getComputedStyle(el);

      const gapY = parseFloat(style.rowGap) || 0;
      const gapX = parseFloat(style.columnGap) || 0;

      const rows = Math.floor((el.clientHeight + gapY) / (height + gapY));
      const columns = Math.floor((el.clientWidth + gapX) / (width + gapX));

      setCount(Math.max(1, columns * rows));
    });

    observer.observe(el);
    observer.observe(first);

    return () => observer.disconnect();
  }, []);

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-decorative-pattern"
      ref={mergedRef}
      aria-hidden
      {...rest}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="ex-decorative-pattern-icon">
          {children ?? (
            <svg width="1em" height="1em" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="10" cy="10" r="1"></circle>
            </svg>
          )}
        </span>
      ))}
    </Element>
  );
};

DecorativePattern.displayName = 'DecorativePattern';
