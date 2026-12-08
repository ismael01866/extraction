'use client';

import { type RefObject, useEffect, useState } from 'react';

import { createWebGlRegistry } from './web-gl.registry';

export function useWebGl(
  containerRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
  const [registry] = useState(createWebGlRegistry);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;

    if (!container || !canvas) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    let loading = false;
    let disposed = false;

    let engine: ReturnType<typeof import('./engine/engine').createWebGlEngine> | undefined;

    const start = () => {
      if (disposed || motionPreference.matches || engine || loading) return;

      loading = true;

      import('./engine/engine')
        .then(({ createWebGlEngine }) => {
          loading = false;

          if (disposed) return;

          engine = createWebGlEngine({ container, canvas });
          registry.attach(engine);
        })
        .catch((error) => {
          loading = false;

          // eslint-disable-next-line no-console
          console.warn('[WebGl] Could not start; media remains in the DOM.', error);
        });
    };

    start();

    return () => {
      disposed = true;

      registry.detach();
      engine?.destroy();
    };
  }, [containerRef, canvasRef, registry]);

  return registry;
}
