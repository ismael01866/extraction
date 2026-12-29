'use client';

import React, { type ElementType, useMemo } from 'react';

import './reveal.css';

import { useInView } from '../../hooks';
import { mergeRefs } from '../../utils';
import { Element } from '../element';
import type { RevealProps } from './reveal.types';

export const Reveal = <T extends ElementType = 'div'>(props: RevealProps<T>) => {
  const {
    as = 'div', active, direction = 'up', root, rootMargin, threshold,
    once = true, initialInView = false, ref: forwardedRef, ...rest
  } = props;

  const { ref, isInView } = useInView({ root, rootMargin, threshold, once, initialInView });
  const mergedRef = useMemo(() => mergeRefs(ref, forwardedRef), [ref, forwardedRef]);
  const visible = active ?? isInView;

  return (
    <Element
      as={as as ElementType}
      cssClassName='ex-reveal'
      {...rest}
      ref={mergedRef}
      data-direction={direction}
      data-active={visible ? '' : undefined}
    />
  );
};

Reveal.displayName = 'Reveal';
