import { Camera, Renderer, Transform } from 'ogl';

import type { WebGlEffectConfig } from '../web-gl.types';
import { createFrameLoop } from './engine.frame-loop';
import { createLayerManager } from './engine.layers';

export function createWebGlEngine({
  canvas,
  container,
}: {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
}) {
  const renderer = new Renderer({
    canvas,
    alpha: true,
    antialias: true,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  });

  const gl = renderer.gl;
  if (!gl) throw new Error('WebGL is not available');

  gl.clearColor(0, 0, 0, 0);

  const camera = new Camera(gl, {
    left: -1,
    right: 1,
    bottom: -1,
    top: 1,
    near: -100,
    far: 100,
  });
  const scene = new Transform();
  const shared = {
    u_time: { value: 0 },
    u_mouse: { value: [0, 0] },
    u_presence: { value: 0 },
  };
  const frameLoop = createFrameLoop({
    container,
    uniforms: shared,
    render: () => renderer.render({ scene, camera, sort: false }),
  });
  const layers = createLayerManager({
    container,
    invalidate: frameLoop.invalidate,
    renderNow: frameLoop.renderNow,
    renderer,
    scene,
    shared,
  });

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height);
    camera.orthographic({
      left: -width / 2,
      right: width / 2,
      bottom: -height / 2,
      top: height / 2,
      near: -100,
      far: 100,
    });
    frameLoop.setSize(width, height);
    layers.resize();
    frameLoop.invalidate();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  let destroyed = false;

  return {
    register(element: HTMLElement, configs: WebGlEffectConfig[]) {
      return layers.register(element, configs);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      resizeObserver.disconnect();
      layers.destroy();
      frameLoop.destroy();
      frameLoop.renderNow();
    },
  };
}
