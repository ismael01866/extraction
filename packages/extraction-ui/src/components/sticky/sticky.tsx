'use client';

import React, { ElementType, useMemo } from 'react';

import './sticky.css';

import { mergeRefs } from '../../utils';
import { useStuck } from '../../hooks/use-stuck';
import { Element } from '../element';
import { StickyProps } from './sticky.types';

export const Sticky = <T extends ElementType = 'div'>(props: StickyProps<T>) => {
  const { as = 'div', children, onStuckChange, ref: forwardedRef, root, ...rest } = props;
  const { elRef } = useStuck(onStuckChange, root);
  const mergedRef = useMemo(() => mergeRefs(elRef, forwardedRef), [elRef, forwardedRef]);

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-sticky" ref={mergedRef} {...rest}>
      {children}
    </Element>
  );
};

Sticky.displayName = 'Sticky';
