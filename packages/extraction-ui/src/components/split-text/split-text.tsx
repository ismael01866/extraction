'use client';

import React, { useMemo, useRef } from 'react';
import type { ElementType, ReactElement, ReactNode } from 'react';

import './split-text.css';

import { cn, mergeRefs } from '../../utils';
import { Element } from '../element';
import { SPLIT_TEXT_CLASS_NAMES } from './split-text.constants';
import { useSplitTextMeasurements } from './split-text.hooks';
import { createSplitter } from './split-text.render';
import type { SplitTextProps } from './split-text.types';

export const SplitText = <T extends ElementType = 'span'>(props: SplitTextProps<T>) => {
  const {
    as = 'span',
    asChild = false,
    by = 'letter',
    children,
    cssClassName,
    splitClassName,
    ref: forwardedRef,
    ...rest
  } = props;

  const rootRef = useRef<HTMLElement>(null);
  const ref = useMemo(
    () => mergeRefs(rootRef, forwardedRef as React.Ref<HTMLElement>),
    [forwardedRef],
  );

  const measurements = useSplitTextMeasurements(rootRef, by, [
    children,
    cssClassName,
    splitClassName,
    rest.style,
  ]);
  const { split, splitChildrenOf } = createSplitter(by, measurements, splitClassName);

  const content =
    asChild && React.isValidElement<ReactElement<{ children?: ReactNode }>['props']>(children)
      ? splitChildrenOf(children)
      : split(children);

  return (
    <Element
      as={as as ElementType}
      asChild={asChild}
      data-by={by}
      cssClassName={cn(SPLIT_TEXT_CLASS_NAMES.root, cssClassName)}
      ref={ref}
      {...rest}
    >
      {content}
    </Element>
  );
};

SplitText.displayName = 'SplitText';
