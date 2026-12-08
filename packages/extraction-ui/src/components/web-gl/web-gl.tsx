'use client';

import React, { ElementType, useContext, useEffect, useRef } from 'react';

import './web-gl.css';

import { Element } from '../element';
import { WebGlContext } from './web-gl.context';
import { useWebGl } from './web-gl.hooks';
import { WebGlEffectProps, WebGlRootProps } from './web-gl.types';

import * as Slot from '@radix-ui/react-slot';

export const WebGlRoot = <T extends ElementType = 'div'>(props: WebGlRootProps<T>) => {
  const { as = 'div', children, ...rest } = props;

  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const webGl = useWebGl(containerRef, canvasRef);

  return (
    <WebGlContext value={webGl}>
      <Element as={as as ElementType<any>} ref={containerRef} cssClassName="ex-web-gl" {...rest}>
        <canvas ref={canvasRef} className="ex-web-gl-canvas" aria-hidden="true" />
        {children}
      </Element>
    </WebGlContext>
  );
};

WebGlRoot.displayName = 'WebGl';

export const WebGlEffect = ({ effect, children }: WebGlEffectProps) => {
  const webGl = useContext(WebGlContext);

  if (!webGl) {
    throw new Error('WebGl.Effect must be rendered inside WebGl');
  }

  const effectKey = JSON.stringify(effect);

  const ref = useRef<HTMLElement>(null);
  const latestEffect = useRef(effect);

  latestEffect.current = effect;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    webGl.register(element, latestEffect.current);
    return () => webGl.unregister(element);
  }, [webGl]);

  useEffect(() => {
    if (ref.current) {
      webGl.update(ref.current, latestEffect.current);
    }
  }, [webGl, effectKey]);

  return <Slot.Root ref={ref}>{children}</Slot.Root>;
};

WebGlEffect.displayName = 'WebGl.Effect';
