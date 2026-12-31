import React, { type ElementType } from 'react';

import './flip.css';

import { Element } from '../element';
import type { FlipFaceProps, FlipProps } from './flip.types';

export const FlipRoot = <T extends ElementType = 'div'>(props: FlipProps<T>) => {
  const { as = 'div', active, children, direction = 'horizontal', ...rest } = props;
  const isCompound = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && (child.type === FlipFront || child.type === FlipBack),
  );

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-flip"
      data-active={active}
      data-direction={direction}
      {...rest}
    >
      {isCompound ? (
        children
      ) : (
        <>
          <FlipFront>{children}</FlipFront>
          <FlipBack aria-hidden>{children}</FlipBack>
        </>
      )}
    </Element>
  );
};

FlipRoot.displayName = 'Flip';

export const FlipFront = <T extends ElementType = 'div'>(props: FlipFaceProps<T>) => {
  const { as = 'div', ...rest } = props;

  return <Element as={as as ElementType} cssClassName="ex-flip-item" data-side="first" {...rest} />;
};

FlipFront.displayName = 'Flip.Front';

export const FlipBack = <T extends ElementType = 'div'>(props: FlipFaceProps<T>) => {
  const { as = 'div', ...rest } = props;

  return (
    <Element as={as as ElementType} cssClassName="ex-flip-item" data-side="second" {...rest} />
  );
};

FlipBack.displayName = 'Flip.Back';
