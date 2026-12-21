import React, { ElementType } from 'react';

import './decorations.css';

import { Element } from '../element';
import { DecorationsIndicatorProps, DecorationsProps } from './decorations.types';

const DEFAULT_POSITIONS = [
  'pos-out-top-start',
  'pos-out-top-end',
  'pos-out-bottom-start',
  'pos-out-bottom-end',
];

export const DecorationsRoot = <T extends ElementType = 'div'>(props: DecorationsProps<T>) => {
  const { as = 'div', indicator, positions = DEFAULT_POSITIONS, children, ...rest } = props;

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-decorations" aria-hidden="true" {...rest}>
      {children ??
        positions.map((position) => (
          <DecorationsIndicator key={position} className={position}>
            {indicator}
          </DecorationsIndicator>
        ))}
    </Element>
  );
};

DecorationsRoot.displayName = 'Decorations';

export const DecorationsIndicator = <T extends ElementType = 'div'>(
  props: DecorationsIndicatorProps<T>,
) => {
  const { as = 'div', children, ...rest } = props;

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-decorations-indicator" {...rest}>
      {children ?? (
        <svg className="ex-decorations-indicator-svg" viewBox="0 0 24 24">
          <path d="M0 0h24v24H0z"></path>
        </svg>
      )}
    </Element>
  );
};

DecorationsIndicator.displayName = 'Decorations.Indicator';
