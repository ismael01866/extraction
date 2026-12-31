'use client';

import React, { ElementType, useEffect, useState } from 'react';

import './reveal.css';

import { Element } from '../element';
import { RevealProps } from './reveal.types';

export const Reveal = <T extends ElementType = 'div'>(props: RevealProps<T>) => {
  const { as = 'div', active, direction = 'up', ...rest } = props;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setMounted(true));
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-reveal"
      data-active={mounted && active ? 'true' : undefined}
      data-direction={direction}
      {...rest}
    />
  );
};

Reveal.displayName = 'Reveal';
