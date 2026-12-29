'use client';

import React, { useCallback, useContext, useMemo, useRef, useState } from 'react';

import './rating.css';

import { Element } from '../element';
import { RatingContext } from './rating.context';
import {
  RatingContextValue,
  RatingControlProps,
  RatingIndicatorProps,
  RatingProps,
} from './rating.types';
import { getFill, getFractionFromPointer } from './rating.utils';

import * as RadioGroup from '@radix-ui/react-radio-group';

export const RatingRoot = <T extends React.ElementType = 'div'>(props: RatingProps<T>) => {
  const {
    as = 'div',
    asChild = false,
    children,
    count,
    defaultValue,
    disabled,
    fractions,
    name,
    readOnly = false,
    single = false,
    value,
    onValueChange,
    onMouseLeave,
    ...rest
  } = props;

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;

  const setActiveValue = useCallback(
    (value: string = '') => {
      if (!isControlled) {
        setInternalValue(value);
      }

      setHoveredValue(null);
      onValueChange?.(value);
    },
    [isControlled, onValueChange],
  );

  const context: RatingContextValue = useMemo(
    () => ({
      activeValue,
      setActiveValue,
      hoveredValue,
      setHoveredValue,
      single,
      readOnly,
      fractions,
    }),
    [activeValue, hoveredValue, readOnly, single, fractions, setActiveValue],
  );

  const items = useMemo(() => {
    if (!count) {
      if (!children) {
        throw new Error('Rating requires either a `count` prop or explicit children elements.');
      }

      return children;
    }

    if (children) {
      const childArray = React.Children.toArray(children);
      const template = childArray.find(React.isValidElement) as
        React.ReactElement<RatingControlProps<any>> | undefined;

      if (!template) return null;

      return Array.from({ length: count }, (_, index) => {
        const itemValue = index + 1;

        return React.cloneElement(template, {
          key: itemValue,
          value: String(itemValue),
          'aria-label': template.props['aria-label'] ?? `${itemValue}`,
        });
      });
    }

    return Array.from({ length: count }, (_, index) => {
      const itemValue = index + 1;

      return (
        <RatingControl key={itemValue} value={String(itemValue)} aria-label={`${itemValue}`}>
          <RatingIndicator />
        </RatingControl>
      );
    });
  }, [children, count]);

  return (
    <RatingContext.Provider value={context}>
      <RadioGroup.Root
        value={String(activeValue ?? '')}
        onValueChange={setActiveValue}
        disabled={disabled}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          setHoveredValue(null);
        }}
        asChild
        {...rest}
      >
        <Element
          as={as as React.ElementType<any>}
          ref={rootRef}
          asChild={asChild}
          cssClassName="ex-rating"
        >
          {items}
        </Element>
      </RadioGroup.Root>
      {name ? (
        <input type="hidden" name={name} value={String(activeValue ?? '')} disabled={disabled} />
      ) : null}
    </RatingContext.Provider>
  );
};

RatingRoot.displayName = 'Rating';

export const RatingControl = <T extends React.ElementType = 'button'>(
  props: RatingControlProps<T>,
) => {
  const {
    as: asProp,
    asChild = false,
    children,
    style,
    value,
    onClick,
    onMouseMove,
    ...rest
  } = props;

  const context = useContext(RatingContext);

  if (!context) {
    throw new Error('Rating.Control must be used within Rating');
  }

  if (value === undefined) {
    throw new Error('Rating.Control requires a `value` prop.');
  }

  const {
    activeValue,
    hoveredValue,
    fractions,
    readOnly,
    single,
    setHoveredValue,
    setActiveValue,
  } = context;

  const as = asProp ?? (readOnly ? 'span' : 'button');

  const displayValue = hoveredValue ?? activeValue ?? '0';
  const numericValue = Number(value);
  const numericDisplayValue = Number(displayValue);

  const itemStart = numericValue - 1;

  const fill = getFill(numericDisplayValue, numericValue, fractions);
  const checked = value === activeValue;

  const singleFilledState = hoveredValue != null ? hoveredValue === value : checked;
  const nonFractionsFilled = single ? singleFilledState : fill > 0;

  const filled = fractions ? fill > 0 : nonFractionsFilled;

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!fractions) {
      setHoveredValue(String(value));
      return;
    }

    const fraction = getFractionFromPointer(event, fractions);
    setHoveredValue(String(itemStart + fraction));
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!fractions) return;

    event.preventDefault();
    event.stopPropagation();

    if (event.detail === 0) {
      setActiveValue(String(value));
      return;
    }

    const fraction = getFractionFromPointer(event, fractions);
    setActiveValue(String(itemStart + fraction));
  };

  return (
    <RadioGroup.Item
      asChild
      value={String(value)}
      onClick={
        readOnly
          ? onClick
          : (event: React.MouseEvent<HTMLButtonElement>) => {
              handleClick(event);
              onClick?.(event);
            }
      }
      onMouseMove={
        readOnly
          ? onMouseMove
          : (event: React.MouseEvent<HTMLButtonElement>) => {
              handleMouseMove(event);
              onMouseMove?.(event);
            }
      }
      {...rest}
    >
      <Element
        as={as as React.ElementType<any>}
        asChild={asChild}
        cssClassName="ex-rating-control"
        data-filled={filled}
        data-readonly={readOnly}
        style={{
          ...(fractions && { '--ex-fill': fill }),
          ...style,
        }}
      >
        {children}
      </Element>
    </RadioGroup.Item>
  );
};

RatingControl.displayName = 'Rating.Control';

export const RatingIndicator = <T extends React.ElementType = 'div'>(
  props: RatingIndicatorProps<T>,
) => {
  const { as = 'div', children, forceMount = true, ...rest } = props;

  const content = children ?? (
    <svg className="ex-rating-indicator-svg" viewBox="0 0 24 24">
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0 .611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </svg>
  );

  const clone = (className: string) => {
    if (React.isValidElement<{ className?: string }>(content)) {
      return React.cloneElement(content, {
        className: [content.props.className, className].filter(Boolean).join(' '),
      });
    }

    return <span className={className}>{content}</span>;
  };

  return (
    <RadioGroup.Indicator asChild forceMount={forceMount}>
      <Element as={as as React.ElementType<any>} cssClassName="ex-rating-indicator" {...rest}>
        {clone('ex-rating-indicator-bg')}
        {clone('ex-rating-indicator-fg')}
      </Element>
    </RadioGroup.Indicator>
  );
};

RatingIndicator.displayName = 'Rating.Indicator';
