'use client';

import React, { Children, createContext, type ElementType, useContext, useState } from 'react';

import { Element } from '../element';
import type { ElementProps } from '../element';

type Effect = 'slide' | 'crossfade' | 'flip';
export type SlideDirection = 'up' | 'down' | 'left' | 'right';
export type FlipAxis = 'x' | 'y';

export type MotionRootProps<T extends ElementType> = Omit<ElementProps<T>, 'asChild'> & {
  active?: boolean;
};

const PairContext = createContext<{ active: boolean; effect: Effect } | null>(null);
const SideContext = createContext(0);

export const MotionPair = <T extends ElementType = 'div'>(
  props: MotionRootProps<T> & { effect: Effect; direction?: SlideDirection; axis?: FlipAxis },
) => {
  const { as = 'div', active, effect, direction = 'up', axis = 'y', children, ...rest } = props;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const isActive = active ?? (hovered || focused);
  const events = rest as React.HTMLAttributes<HTMLElement>;

  return (
    <PairContext.Provider value={{ active: isActive, effect }}>
      <Element
        as={as as ElementType}
        cssClassName={`ex-${effect}`}
        {...rest}
        data-active={isActive ? '' : undefined}
        data-direction={effect === 'slide' ? direction : undefined}
        data-axis={effect === 'flip' ? axis : undefined}
        tabIndex={events.tabIndex ?? (active === undefined ? 0 : undefined)}
        onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
          events.onPointerEnter?.(event);
          if (!event.defaultPrevented && event.pointerType !== 'touch') setHovered(true);
        }}
        onPointerLeave={(event: React.PointerEvent<HTMLElement>) => {
          events.onPointerLeave?.(event);
          setHovered(false);
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => {
          events.onFocus?.(event);
          if (!event.defaultPrevented) setFocused(true);
        }}
        onBlur={(event: React.FocusEvent<HTMLElement>) => {
          events.onBlur?.(event);
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
          }
        }}
      >
        {Children.map(children, (child, index) => (
          <SideContext.Provider value={index}>{child}</SideContext.Provider>
        ))}
      </Element>
    </PairContext.Provider>
  );
};

export type MotionItemProps<T extends ElementType> = ElementProps<T>;

export const MotionItem = <T extends ElementType = 'div'>(
  props: MotionItemProps<T> & { side?: 0 | 1 },
) => {
  const { as = 'div', side, children, ...rest } = props;
  const pair = useContext(PairContext);
  const index = useContext(SideContext);
  if (!pair) throw new Error('Motion items must be used within a motion effect.');

  const position = side ?? index;
  const current = position === (pair.active ? 1 : 0);
  const attributes = rest as React.HTMLAttributes<HTMLElement>;

  return (
    <Element
      as={as as ElementType}
      cssClassName={`ex-${pair.effect}-item`}
      {...rest}
      data-side={position === 0 ? 'first' : 'second'}
      data-current={current ? 'true' : 'false'}
      aria-hidden={current ? attributes['aria-hidden'] : true}
      inert={current ? attributes.inert : true}
    >
      {children}
    </Element>
  );
};
