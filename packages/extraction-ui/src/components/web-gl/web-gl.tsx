'use client';

import React, { ElementType, useCallback, useContext, useMemo, useRef } from 'react';

import './web-gl.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { WebGLContext } from './web-gl.context';
import { useWebGL, useWebGLMedia } from './web-gl.hooks';
import type {
  WebGLCanvasProps,
  WebGLEffectProps,
  WebGLFillProps,
  WebGLImageProps,
  WebGLRootProps,
  WebGLTextProps,
} from './web-gl.types';

export const WebGLRoot = <T extends ElementType = 'div'>(props: WebGLRootProps<T>) => {
  const { as = 'div', children, ref: forwardedRef, ...rest } = props;

  const containerRef = useRef(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  const webGL = useWebGL(containerRef);

  return (
    <WebGLContext value={webGL}>
      <Element as={as as ElementType<any>} ref={mergedRef} cssClassName="ex-web-gl" {...rest}>
        {children}
      </Element>
    </WebGLContext>
  );
};

WebGLRoot.displayName = 'WebGL';

export const WebGLCanvas = <T extends ElementType = 'canvas'>(
  props: WebGLCanvasProps & { as?: T },
) => {
  const webGL = useContext(WebGLContext);

  if (!webGL) {
    throw new Error('WebGL.Canvas must be rendered inside WebGL');
  }

  const { as = 'canvas', ref: forwardedRef, ...rest } = props;

  const setCanvasRef = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      webGL.canvasRef.current = canvas;
      webGL.setCanvas(canvas);

      if (typeof forwardedRef === 'function') {
        forwardedRef(canvas);
      } else if (forwardedRef) {
        forwardedRef.current = canvas;
      }
    },
    [forwardedRef, webGL.canvasRef, webGL.setCanvas],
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

WebGLCanvas.displayName = 'WebGL.Canvas';

export const WebGLImage = <T extends ElementType = 'img'>(props: WebGLImageProps<T>) => {
  const { as = 'img', effect = [], ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGLMedia(containerRef, effect, 'image', 'WebGL.Image');

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-web-gl-image" ref={mergedRef} {...rest} />
  );
};

WebGLImage.displayName = 'WebGL.Image';

export const WebGLText = <T extends ElementType = 'div'>(props: WebGLTextProps<T>) => {
  const { as = 'div', children, effect = [], ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGLMedia(containerRef, effect, 'text', 'WebGL.Text');

  return (
    <Element as={as as ElementType<any>} cssClassName="ex-web-gl-text" ref={mergedRef} {...rest}>
      {children}
    </Element>
  );
};

WebGLText.displayName = 'WebGL.Text';

export const WebGLEffect = <T extends ElementType = 'div'>(props: WebGLEffectProps<T>) => {
  const { as = 'div', effect = [], ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGLMedia(containerRef, effect, 'effect', 'WebGL.Effect');

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-web-gl-effect"
      ref={mergedRef}
      aria-hidden
      {...rest}
    />
  );
};

WebGLEffect.displayName = 'WebGL.Effect';

export const WebGLFill = <T extends ElementType = 'div'>(props: WebGLFillProps<T>) => {
  const { as = 'div', children, effect = [], ref: forwardedRef, ...rest } = props;

  const containerRef = useRef<HTMLElement>(null);
  const mergedRef = useMemo(() => mergeRefs(containerRef, forwardedRef), [forwardedRef]);

  useWebGLMedia(containerRef, effect, 'container', 'WebGL.Fill');

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-web-gl-fill"
      ref={mergedRef}
      aria-hidden
      {...rest}
    >
      {children}
    </Element>
  );
};

WebGLFill.displayName = 'WebGL.Fill';
