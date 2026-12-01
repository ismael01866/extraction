'use client';

import React, { ElementType, useRef } from 'react';

import './in-view-progress.css';

import { useInView, useInViewProgress } from '../../hooks';
import { Element } from '../element';
import { InViewProgressProps } from './in-view-progress.types';
import { EASINGS, interpolateCSS } from './in-view-progress.utils';

export const InViewProgress = <T extends ElementType = 'div'>(props: InViewProgressProps<T>) => {
  const {
    as = 'div',
    children,
    vars,
    ease = 'linear',
    start,
    end,
    smooth,
    reducedMotion,
    rootMargin,
    onProgress,
    onEnter,
    onLeave,
    onEnterBack,
    onLeaveBack,
    ...rest
  } = props;

  const ref = useRef<HTMLElement>(null);
  const { ref: inViewRef, isInView } = useInView({ rootMargin });

  const easeFn = typeof ease === 'function' ? ease : (EASINGS[ease] ?? EASINGS.linear);

  const apply = (progress: number, el: HTMLElement) => {
    const p = easeFn(progress);

    if (vars) {
      Object.entries(vars).forEach(([name, range]) => {
        el.style.setProperty(name, interpolateCSS(range, p));
      });
    }

    onProgress?.(progress, el);
  };

  useInViewProgress({
    ref,
    enabled: isInView,
    end,
    reducedMotion,
    smooth,
    start,
    onEnter,
    onLeave,
    onEnterBack,
    onLeaveBack,
    onProgress: apply,
  });

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-in-view-progress"
      ref={(node: HTMLElement | null) => {
        ref.current = node;
        if (inViewRef) inViewRef.current = node;
      }}
      {...rest}
    >
      {children}
    </Element>
  );
};

InViewProgress.displayName = 'InViewProgress';
