'use client';

import { type RefObject, useContext, useEffect, useRef, useState } from 'react';

import { LayerType } from './engine/shared/types';
import { WebGLContext } from './web-gl.context';
import { createWebGLRegistry } from './web-gl.registry';
import { WebGLEffectConfig } from './web-gl.types';

export function useWebGL(containerRef: RefObject<HTMLElement | null>) {
  const [registry] = useState(createWebGLRegistry);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !canvas) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    let loading = false;
    let disposed = false;

    let engine: ReturnType<typeof import('./engine/core/engine').createWebGLEngine> | undefined;

    const stop = () => {
      registry.detach();
      engine?.destroy();
      engine = undefined;
    };

    const start = () => {
      if (disposed || motionPreference.matches || engine || loading) return;

      loading = true;

      import('./engine/core/engine')
        .then(({ createWebGLEngine }) => {
          loading = false;

          if (disposed || motionPreference.matches) return;

          engine = createWebGLEngine({ container, canvas });
          registry.attach(engine);
        })
        .catch((error) => {
          loading = false;

          // eslint-disable-next-line no-console
          console.warn('[WebGL] Could not start; media remains in the DOM.', error);
        });
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        stop();
        return;
      }

      start();
    };

    start();
    motionPreference.addEventListener('change', onMotionPreferenceChange);

    return () => {
      disposed = true;
      motionPreference.removeEventListener('change', onMotionPreferenceChange);
      stop();
    };
  }, [containerRef, canvas, registry]);

  return { ...registry, canvasRef, setCanvas };
}

export function useWebGLMedia(
  ref: { current: HTMLElement | null },
  effect: WebGLEffectConfig[],
  target: LayerType,
  name: string,
) {
  const webGL = useContext(WebGLContext);

  if (!webGL) {
    throw new Error(`${name} must be rendered inside WebGL`);
  }

  const effectKey = JSON.stringify(effect);
  const latestEffect = useRef(effect);

  latestEffect.current = effect;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    webGL.register(element, latestEffect.current, target);
    return () => webGL.unregister(element);
  }, [webGL, target]);

  useEffect(() => {
    const element = ref.current;

    if (element) {
      webGL.update(element, latestEffect.current);
    }
  }, [webGL, effectKey, target]);
}
