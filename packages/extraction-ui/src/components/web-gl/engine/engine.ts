import { Camera, Renderer, Transform } from 'ogl';

import type { WebGlEffectConfig } from '../web-gl.types';
import { POINTER_TRAIL_POINT_COUNT, SAMPLED_TRAIL_POINT_COUNT } from './engine.constants';
import { createFrameLoop } from './engine.frame-loop';
import { createLayerManager } from './engine.layers';
import type { MediaType } from './engine.types';

const MAX_DEVICE_PIXEL_RATIO = 2;
const CAMERA_DEPTH = 100;

export function createWebGlEngine({
  canvas,
  container,
}: {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
}) {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
  const renderer = new Renderer({
    canvas,
    alpha: true,
    antialias: true,
    dpr,
  });

  const gl = renderer.gl;
  if (!gl) throw new Error('WebGL is not available');

  gl.clearColor(0, 0, 0, 0);

  const camera = new Camera(gl, {
    left: -1,
    right: 1,
    bottom: -1,
    top: 1,
    near: -CAMERA_DEPTH,
    far: CAMERA_DEPTH,
  });
  const scene = new Transform();
  const shared = {
    u_time: { value: 0 },
    u_mouse: { value: [0, 0] },
    u_cursor: { value: [0, 0] },
    u_presence: { value: 0 },
    u_pointerTrail: { value: Array(POINTER_TRAIL_POINT_COUNT * 4).fill(0) },
    u_sampledTrail: { value: Array(SAMPLED_TRAIL_POINT_COUNT * 4).fill(0) },
  };
  let layers: ReturnType<typeof createLayerManager> | undefined;
  const frameLoop = createFrameLoop({
    container,
    uniforms: shared,
    render: () => renderer.render({ scene, camera, sort: false }),
    updateFrame: (deltaTime, pointer) =>
      layers?.updateFrame(deltaTime, pointer) ?? false,
  });
  layers = createLayerManager({
    container,
    dpr,
    invalidate: frameLoop.invalidate,
    renderNow: frameLoop.renderNow,
    renderer,
    scene,
    setContinuousAnimation: frameLoop.setContinuousAnimation,
    setBackgroundAnimation: frameLoop.setBackgroundAnimation,
    setSampledTrailEnabled: frameLoop.setSampledTrailEnabled,
    setPointerTrailEnabled: frameLoop.setPointerTrailEnabled,
    shared,
  });

  const updateCamera = (width: number, height: number) => {
    camera.orthographic({
      left: -width / 2,
      right: width / 2,
      bottom: -height / 2,
      top: height / 2,
      near: -CAMERA_DEPTH,
      far: CAMERA_DEPTH,
    });
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height);
    updateCamera(width, height);
    frameLoop.setSize(width, height);
    layers.resize();
    frameLoop.invalidate();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  let destroyed = false;

  const register = (element: HTMLElement, configs: WebGlEffectConfig[], target: MediaType) =>
    layers.register(element, configs, target);

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    resizeObserver.disconnect();
    layers.destroy();
    frameLoop.destroy();
    frameLoop.renderNow();
  };

  return {
    register,
    destroy,
  };
}
