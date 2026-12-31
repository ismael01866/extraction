import React, { type ElementType } from 'react';

import './crossfade.css';

import { Element } from '../element';
import type { CrossfadeItemProps, CrossfadeProps } from './crossfade.types';

export const CrossfadeRoot = <T extends ElementType = 'div'>(props: CrossfadeProps<T>) => {
  const { as = 'div', active, children, ...rest } = props;
  return (
    <Element as={as as ElementType} cssClassName="ex-crossfade" data-active={active} {...rest}>
      {children}
    </Element>
  );
};

CrossfadeRoot.displayName = 'Crossfade';

export const CrossfadeItem = <T extends ElementType = 'div'>(props: CrossfadeItemProps<T>) => {
  const { as = 'div', ...rest } = props;

  return <Element as={as as ElementType} cssClassName="ex-crossfade-item" {...rest} />;
};

CrossfadeItem.displayName = 'Crossfade.Item';
