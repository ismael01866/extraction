'use client';

import { type RefObject, useContext, useEffect, useRef, useState } from 'react';

import { MediaType } from './engine/engine.types';
import { WebGlContext } from './web-gl.context';
import { createWebGlRegistry } from './web-gl.registry';
import { WebGlEffectConfig } from './web-gl.types';

export function useWebGl(containerRef: RefObject<HTMLElement | null>) {
  const [registry] = useState(createWebGlRegistry);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !canvas) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    let loading = false;
    let disposed = false;

    let engine: ReturnType<typeof import('./engine/engine').createWebGlEngine> | undefined;

    const stop = () => {
      registry.detach();
      engine?.destroy();
      engine = undefined;
    };

    const start = () => {
      if (disposed || motionPreference.matches || engine || loading) return;

      loading = true;

      import('./engine/engine')
        .then(({ createWebGlEngine }) => {
          loading = false;

          if (disposed || motionPreference.matches) return;

          engine = createWebGlEngine({ container, canvas });
          registry.attach(engine);
        })
        .catch((error) => {
          loading = false;

          // eslint-disable-next-line no-console
          console.warn('[WebGl] Could not start; media remains in the DOM.', error);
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

export function useWebGlMedia(
  ref: { current: HTMLElement | null },
  effect: WebGlEffectConfig[],
  target: MediaType,
  name: string,
) {
  const webGl = useContext(WebGlContext);

  if (!webGl) {
    throw new Error(`${name} must be rendered inside WebGl`);
  }

  const effectKey = JSON.stringify(effect);
  const latestEffect = useRef(effect);

  latestEffect.current = effect;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    webGl.register(element, latestEffect.current, target);
    return () => webGl.unregister(element);
  }, [webGl, target]);

  useEffect(() => {
    const element = ref.current;

    if (element) {
      webGl.update(element, latestEffect.current);
    }
  }, [webGl, effectKey, target]);
}
