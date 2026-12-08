'use client';

import React, { ElementType } from 'react';

import './sticky.css';

import { Element } from '../element';
import { useStuck } from '../../hooks/use-stuck';
import { StickyProps } from './sticky.types';

export const Sticky = <T extends ElementType = 'div'>(props: StickyProps<T>) => {
  const { as = 'div', children, onStuckChange, root, ...rest } = props;
  const { elRef } = useStuck(onStuckChange, root);

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-sticky" ref={elRef} {...rest}>
      {children}
    </Element>
  );
};

Sticky.displayName = 'Sticky';
