'use client';

import React, { ElementType, HTMLAttributes, useContext, useState } from 'react';

import './slide.css';

import { Element } from '../element';
import { SlideContext, SlideItemIndexContext } from './slide.context';
import { SlideItemProps, SlideProps } from './slide.types';

export const SlideRoot = <T extends ElementType = 'div'>(props: SlideProps<T>) => {
  const { active, as = 'div', children, direction = 'up', ...others } = props;
  const { onBlur, onFocus, onPointerEnter, onPointerLeave, tabIndex, ...rest } =
    others as HTMLAttributes<HTMLElement>;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const isActive = active ?? (hovered || focused);

  return (
    <SlideContext.Provider value={{ active: isActive }}>
      <Element
        as={as as ElementType}
        cssClassName="ex-slide"
        data-active={isActive ? '' : undefined}
        data-direction={direction}
        onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
          onPointerEnter?.(event);
          if (!event.defaultPrevented && event.pointerType !== 'touch') {
            setHovered(true);
          }
        }}
        onPointerLeave={(event: React.PointerEvent<HTMLElement>) => {
          onPointerLeave?.(event);
          setHovered(false);
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => {
          onFocus?.(event);
          if (!event.defaultPrevented && event.target === event.currentTarget) {
            setFocused(true);
          }
        }}
        onBlur={(event: React.FocusEvent<HTMLElement>) => {
          onBlur?.(event);
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setFocused(false);
          }
        }}
        tabIndex={tabIndex ?? (active === undefined ? 0 : undefined)}
        {...rest}
      >
        {React.Children.map(React.Children.toArray(children), (child, index) => (
          <SlideItemIndexContext.Provider value={index}>{child}</SlideItemIndexContext.Provider>
        ))}
      </Element>
    </SlideContext.Provider>
  );
};

SlideRoot.displayName = 'Slide';

export const SlideItem = <T extends ElementType = 'div'>(props: SlideItemProps<T>) => {
  const { as = 'div', children, side, ...others } = props;
  const { 'aria-hidden': ariaHidden, inert, ...rest } = others as HTMLAttributes<HTMLElement>;

  const slide = useContext(SlideContext);
  const index = useContext(SlideItemIndexContext);

  if (!slide) {
    throw new Error('Slide.Item must be used within Slide.');
  }

  const position = side ?? index;
  const current = position === (slide.active ? 1 : 0);

  return (
    <Element
      as={as as ElementType}
      aria-hidden={current ? ariaHidden : true}
      cssClassName="ex-slide-item"
      data-side={position === 0 ? 'first' : 'second'}
      data-current={current ? 'true' : 'false'}
      inert={current ? inert : true}
      {...rest}
    >
      {children}
    </Element>
  );
};

SlideItem.displayName = 'Slide.Item';
