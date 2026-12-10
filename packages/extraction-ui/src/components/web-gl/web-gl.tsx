'use client';

import React, { ElementType, useCallback, useContext, useMemo, useRef } from 'react';

import './web-gl.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { Image } from '../image';
import { WebGlContext } from './web-gl.context';
import { useWebGl, useWebGlMedia } from './web-gl.hooks';
import type {
  WebGlCanvasProps,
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

export const WebGlImage = (props: WebGlImageProps) => {
  const { effect, ref: forwardedRef, ...imageProps } = props;

  const containerRef = useRef<HTMLImageElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGlMedia(containerRef, effect, 'image', 'WebGl.Image');

  return <Image ref={mergedRef} {...imageProps} />;
};

WebGlImage.displayName = 'WebGl.Image';

export const WebGlText = <T extends ElementType = 'div'>(props: WebGlTextProps<T>) => {
  const { as = 'div', children, effect, ref: forwardedRef, ...elementProps } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGlMedia(containerRef, effect, 'text', 'WebGl.Text');

  return (
    <Element as={as as ElementType<any>} ref={mergedRef} {...elementProps}>
      {children}
    </Element>
  );
};

WebGlText.displayName = 'WebGl.Text';
