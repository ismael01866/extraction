'use client';

import React, { ElementType, useCallback, useContext, useMemo, useRef } from 'react';

import './web-gl.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { WebGlContext } from './web-gl.context';
import { useWebGl, useWebGlMedia } from './web-gl.hooks';
import type {
  WebGlCanvasProps,
  WebGlContainerProps,
  WebGlImageProps,
  WebGlRootProps,
  WebGlTextProps,
} from './web-gl.types';

export const WebGlRoot = <T extends ElementType = 'div'>(props: WebGlRootProps<T>) => {
  const { as = 'div', children, ref: forwardedRef, ...rest } = props;

  const containerRef = useRef(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  const webGl = useWebGl(containerRef);

  return (
    <WebGlContext value={webGl}>
      <Element as={as as ElementType<any>} ref={mergedRef} cssClassName="ex-web-gl" {...rest}>
        {children}
      </Element>
    </WebGlContext>
  );
};

WebGlRoot.displayName = 'WebGl';

export const WebGlCanvas = <T extends ElementType = 'canvas'>(
  props: WebGlCanvasProps & { as?: T },
) => {
  const webGl = useContext(WebGlContext);

  if (!webGl) {
    throw new Error('WebGl.Canvas must be rendered inside WebGl');
  }

  const { as = 'canvas', ref: forwardedRef, ...rest } = props;

  const setCanvasRef = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      webGl.canvasRef.current = canvas;
      webGl.setCanvas(canvas);

      if (typeof forwardedRef === 'function') {
        forwardedRef(canvas);
      } else if (forwardedRef) {
        forwardedRef.current = canvas;
      }
    },
    [forwardedRef, webGl.canvasRef, webGl.setCanvas],
  );

  return (
    <Element
      as={as as ElementType<any>}
      ref={setCanvasRef}
      cssClassName="ex-web-gl-canvas"
      aria-hidden
      {...rest}
    />
  );
};

WebGlCanvas.displayName = 'WebGl.Canvas';

export const WebGlImage = <T extends ElementType = 'div'>(props: WebGlImageProps<T>) => {
  const { as, children, effect, ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGlMedia(containerRef, effect, 'image', 'WebGl.Image');

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-web-gl-image" ref={mergedRef} {...rest}>
      {children}
    </Element>
  );
};

WebGlImage.displayName = 'WebGl.Image';

export const WebGlText = <T extends ElementType = 'div'>(props: WebGlTextProps<T>) => {
  const { as = 'div', children, effect, ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGlMedia(containerRef, effect, 'text', 'WebGl.Text');

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-web-gl-text" ref={mergedRef} {...rest}>
      {children}
    </Element>
  );
};

WebGlText.displayName = 'WebGl.Text';

export const WebGlContainer = <T extends ElementType = 'div'>(props: WebGlContainerProps<T>) => {
  const { as = 'div', children, effect, ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGlMedia(containerRef, effect, 'container', 'WebGl.Container');

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-web-gl-container"
      ref={mergedRef}
      aria-hidden
      {...rest}
    >
      {children}
    </Element>
  );
};

WebGlContainer.displayName = 'WebGl.Container';
