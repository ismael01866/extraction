'use client';

import React, { ElementType, TransitionEvent, useMemo, useState } from 'react';

import './in-view.css';

import { useInView } from '../../hooks';
import { cn, mergeRefs } from '../../utils';
import { Element } from '../element';
import { InViewProps } from './in-view.types';

export const InView = <T extends ElementType = 'div'>(props: InViewProps<T>) => {
  const {
    as = 'div',
    children,
    className,
    activeClassName,
    inactiveClassName,
    initialClassName,
    onTransitionEnd,
    ref: forwardedRef,
    ...inViewOptions
  } = props;

  const {
    root,
    rootMargin,
    threshold,
    once = false,
    initialInView = false,
    ...rest
  } = inViewOptions;

  const { ref, isInView } = useInView({
    root,
    rootMargin,
    threshold,
    once,
    initialInView,
  });
  const mergedRef = useMemo(() => mergeRefs(ref, forwardedRef), [forwardedRef, ref]);

  const [hasInitial, setHasInitial] = useState(Boolean(initialClassName));

  const handleTransitionEnd = (event: TransitionEvent<any>) => {
    onTransitionEnd?.(event);

    if (event.target !== event.currentTarget) return;
    if (hasInitial && isInView) setHasInitial(false);
  };

  const classes = cn(
    className,
    hasInitial && initialClassName,
    isInView ? activeClassName : inactiveClassName,
  );
  const content = typeof children === 'function' ? children({ isInView }) : children;

  return (
    <Element
      ref={mergedRef}
      as={as as ElementType<any>}
      className={classes}
      cssClassName="ex-in-view"
      onTransitionEnd={handleTransitionEnd}
      {...rest}
    >
      {content}
    </Element>
  );
};

InView.displayName = 'InView';
