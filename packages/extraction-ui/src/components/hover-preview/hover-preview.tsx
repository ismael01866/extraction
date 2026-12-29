'use client';

import React, { ElementType, useEffect, useRef } from 'react';

import './hover-preview.css';

import { Element } from '../element';
import { HoverPreviewContentProps, HoverPreviewProps } from './hover-preview.types';

const capturePreviewOpacity = (root: HTMLElement) => {
  const content = Array.from(root.querySelectorAll<HTMLElement>('.ex-hover-preview-content')).find(
    (preview) => preview.closest('.ex-hover-preview') === root,
  );
  if (!content) return;

  const { opacity, visibility } = getComputedStyle(content);
  root.style.setProperty(
    '--ex-hover-preview-from-opacity',
    visibility === 'hidden' ? '0' : opacity,
  );
};

export const HoverPreviewRoot = <T extends ElementType = 'div'>(props: HoverPreviewProps<T>) => {
  const {
    as = 'div',
    children,
    disabled = false,
    follow = true,
    offset,
    smooth = 0,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    ...rest
  } = props;

  const element = useRef<HTMLElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef<number>(0);

  const settings = useRef({ follow, offset, smooth });
  settings.current = { follow, offset, smooth };

  const render = () => {
    const el = element.current;
    if (!el) return;

    const { offset, smooth } = settings.current;
    const k = 1 - smooth;

    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;

    el.style.setProperty('--ex-hover-x', `${current.current.x + (offset?.x ?? 0)}px`);
    el.style.setProperty('--ex-hover-y', `${current.current.y + (offset?.y ?? 0)}px`);

    const dx = target.current.x - current.current.x;
    const dy = target.current.y - current.current.y;

    if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
      frame.current = requestAnimationFrame(render);
    }
  };

  const locate = (event: React.PointerEvent<HTMLElement>) => {
    const { follow } = settings.current;
    const rect = event.currentTarget.getBoundingClientRect();

    target.current = {
      x: follow === true || follow === 'x' ? event.clientX - rect.left : rect.width / 2,
      y: follow === true || follow === 'y' ? event.clientY - rect.top : rect.height / 2,
    };
  };

  const handleEnter = (event: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;

    capturePreviewOpacity(event.currentTarget);
    onPointerEnter?.(event);

    element.current = event.currentTarget;
    locate(event);
    current.current = { ...target.current }; // snap so it doesn't fly in from previous row

    cancelAnimationFrame(frame.current);
    render();

    event.currentTarget.dataset.active = '';
  };

  const handleMove = (event: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;

    onPointerMove?.(event);

    locate(event);

    cancelAnimationFrame(frame.current);
    render();
  };

  const handleLeave = (event: React.PointerEvent<HTMLElement>) => {
    if (disabled) {
      delete event.currentTarget.dataset.active;
      return;
    }

    capturePreviewOpacity(event.currentTarget);
    onPointerLeave?.(event);
    delete event.currentTarget.dataset.active;
  };

  useEffect(() => {
    if (!disabled) return;

    cancelAnimationFrame(frame.current);
    if (element.current) {
      capturePreviewOpacity(element.current);
      delete element.current.dataset.active;
    }
  }, [disabled]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-hover-preview"
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      {children}
    </Element>
  );
};

HoverPreviewRoot.displayName = 'HoverPreview';

export const HoverPreviewContent = <T extends ElementType = 'div'>(
  props: HoverPreviewContentProps<T>,
) => {
  const { as = 'div', children, ...rest } = props;

  return (
    <Element as={as as ElementType} cssClassName="ex-hover-preview-content" aria-hidden {...rest}>
      {children}
    </Element>
  );
};

HoverPreviewContent.displayName = 'HoverPreview.Content';
