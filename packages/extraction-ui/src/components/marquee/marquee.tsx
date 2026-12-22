'use client';

import React, { ElementType, useContext, useMemo, useRef } from 'react';

import './marquee.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { MarqueeContext } from './marquee.context';
import {
  MarqueeContextValue,
  MarqueeItemProps,
  MarqueeProps,
  MarqueeTrackProps,
} from './marquee.types';
import { useMarqueeDrag } from './use-marquee-drag';

export const MarqueeRoot = <T extends ElementType = 'div'>(props: MarqueeProps<T>) => {
  const { as = 'div', children, draggable = false, orientation = 'horizontal', ...rest } = props;

  const context: MarqueeContextValue = React.useMemo(
    () => ({
      draggable,
      orientation,
    }),
    [draggable, orientation],
  );

  return (
    <MarqueeContext.Provider value={context}>
      <Element
        as={as as ElementType}
        cssClassName="ex-marquee"
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </Element>
    </MarqueeContext.Provider>
  );
};

MarqueeRoot.displayName = 'Marquee';
export const MarqueeTrack = <T extends ElementType = 'div'>(props: MarqueeTrackProps<T>) => {
  const {
    as = 'div', children, ref: forwardedRef, onKeyDown, onBlur, onFocus, onPointerDown, ...rest
  } = props;

  const context = useContext(MarqueeContext);

  if (!context) {
    throw new Error('Marquee.Track must be used within Marquee');
  }

  const { draggable, orientation } = context;

  const trackRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(trackRef, forwardedRef), [forwardedRef]);

  const { moveBy, finishKeyboardMove, ...dragHandlers } = useMarqueeDrag(trackRef, {
    orientation,
    enabled: draggable,
  });

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !draggable || event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const backward = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
    const forward = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    if (event.key !== backward && event.key !== forward) return;

    event.preventDefault();
    const viewport = event.currentTarget.parentElement;
    const size = orientation === 'horizontal' ? viewport?.clientWidth : viewport?.clientHeight;
    moveBy((event.key === forward ? -1 : 1) * Math.max(40, (size || 0) / 4));
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    onBlur?.(event);
    if (!event.currentTarget.contains(event.relatedTarget)) finishKeyboardMove();
  };

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    onFocus?.(event);
    if (event.target === event.currentTarget) return;

    const viewport = event.currentTarget.parentElement?.getBoundingClientRect();
    const target = event.target.getBoundingClientRect();
    if (viewport && (target.left < viewport.left || target.right > viewport.right ||
      target.top < viewport.top || target.bottom > viewport.bottom)) {
      event.target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented) return;
    const target = event.target;
    if (target instanceof globalThis.Element && target.closest(
      'a[href], button, input, select, textarea, [contenteditable="true"], [role="button"]',
    )) return;
    dragHandlers.onPointerDown(event);
  };

  const handleDragStart = (e: React.DragEvent) => {
    const target = e.target;

    if (target instanceof globalThis.Element && target.closest('img, a')) {
      e.preventDefault();
    }
  };

  return (
    <Element
      ref={mergedRef}
      as={as as ElementType}
      cssClassName="ex-marquee-track"
      data-draggable={draggable || undefined}
      {...(draggable ? { tabIndex: 0, role: 'group', 'aria-label': 'Marquee track' } : {})}
      onDragStart={handleDragStart}
      {...(draggable ? dragHandlers : {})}
      {...rest}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onPointerDown={handlePointerDown}
    >
      {children}
      <Element cssClassName="ex-marquee-duplicate" inert aria-hidden="true">
        {children}
      </Element>
    </Element>
  );
};

MarqueeTrack.displayName = 'Marquee.Track';

export const MarqueeItem = <T extends ElementType = 'div'>(props: MarqueeItemProps<T>) => {
  const { as = 'div', children, ...rest } = props;

  return (
    <Element as={as as ElementType} cssClassName="ex-marquee-item" {...rest}>
      {children}
    </Element>
  );
};

MarqueeItem.displayName = 'Marquee.Item';
