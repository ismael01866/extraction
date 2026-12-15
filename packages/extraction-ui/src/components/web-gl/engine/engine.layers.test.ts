import type { Renderer, Transform } from 'ogl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createImageMediaLayer, createProceduralMediaLayer } from './engine.media';
import { createLayerManager } from './engine.layers';
import { createTextMediaLayer } from './engine.text';
import type { SharedUniforms } from './engine.types';

vi.mock('./engine.media', () => ({
  createImageMediaLayer: vi.fn(
    (options: { image: HTMLImageElement; scene: Transform; source: string }) => {
      const mesh = {} as Transform;
      options.scene.children?.push(mesh);
      return {
        mesh,
        source: options.source,
        updateLayout() {},
        updateEffects() {},
        updateFrame() {
          return false;
        },
        dispose() {},
      };
    },
  ),
  createProceduralMediaLayer: vi.fn((options: { scene: Transform; source: string }) => {
    const mesh = {} as Transform;
    options.scene.children?.push(mesh);
    return {
      mesh,
      source: options.source,
      updateLayout() {},
      updateEffects() {},
      updateFrame() {
        return false;
      },
      dispose() {},
    };
  }),
}));

vi.mock('./engine.text', () => ({
  createTextMediaLayer: vi.fn((options: { scene: Transform; source: string }) => {
    const mesh = {} as Transform;
    options.scene.children?.push(mesh);
    return {
      mesh,
      source: options.source,
      updateLayout() {},
      updateEffects() {},
      updateFrame() {
        return false;
      },
      dispose() {},
    };
  }),
}));

describe('background animation requirements', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('updates animation scheduling when speed or layers change', () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const setBackgroundAnimation = vi.fn();
    const setContinuousAnimation = vi.fn();
    const setPointerTrailEnabled = vi.fn();
    const shared: SharedUniforms = {
      u_time: { value: 0 },
      u_mouse: { value: [0, 0] },
      u_cursor: { value: [0, 0] },
      u_presence: { value: 0 },
      u_pointerTrail: { value: [] },
      u_sampledTrail: { value: [] },
    };
    const manager = createLayerManager({
      container: document.createElement('div'),
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene: {} as Transform,
      setContinuousAnimation,
      setBackgroundAnimation,
      setSampledTrailEnabled: vi.fn(),
      setPointerTrailEnabled,
      shared,
    });

    const background = manager.register(
      document.createElement('div'),
      [{ type: 'bg-chromatic' }],
      'text',
    );
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(true);
    expect(setContinuousAnimation).toHaveBeenLastCalledWith(false);

    const cursor = manager.register(
      document.createElement('div'),
      [{ type: 'cursor-liquid' }],
      'text',
    );
    background.update([{ type: 'bg-chromatic', speed: 0 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(false);
    expect(setPointerTrailEnabled).toHaveBeenLastCalledWith(true);

    background.update([{ type: 'bg-chromatic', speed: 2 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(true);
    background.update([{ type: 'bg-liquid', speed: 0 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(false);
    background.update([{ type: 'bg-liquid', speed: 0.2 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(true);
    background.update([{ type: 'bg-wave', speed: 0 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(false);
    background.update([{ type: 'bg-wave' }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(true);
    background.unregister();
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(false);
    cursor.unregister();
    expect(setPointerTrailEnabled).toHaveBeenLastCalledWith(false);
    manager.destroy();
  });

  it('schedules glitch animation only when its speed is nonzero', () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const setContinuousAnimation = vi.fn();
    const setBackgroundAnimation = vi.fn();
    const manager = createLayerManager({
      container: document.createElement('div'),
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene: {} as Transform,
      setContinuousAnimation,
      setBackgroundAnimation,
      setSampledTrailEnabled: vi.fn(),
      setPointerTrailEnabled: vi.fn(),
      shared: {
        u_time: { value: 0 },
        u_mouse: { value: [0, 0] },
        u_cursor: { value: [0, 0] },
        u_presence: { value: 0 },
        u_pointerTrail: { value: [] },
        u_sampledTrail: { value: [] },
      },
    });
    const cursor = manager.register(
      document.createElement('div'),
      [{ type: 'cursor-glitch', speed: 0 }],
      'text',
    );
    expect(setContinuousAnimation).toHaveBeenLastCalledWith(false);
    cursor.update([{ type: 'cursor-glitch', speed: 1 }]);
    expect(setContinuousAnimation).toHaveBeenLastCalledWith(true);
    const background = manager.register(
      document.createElement('div'),
      [{ type: 'bg-glitch', speed: 0 }],
      'text',
    );
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(false);
    background.update([{ type: 'bg-glitch', speed: 1 }]);
    expect(setBackgroundAnimation).toHaveBeenLastCalledWith(true);
    cursor.unregister();
    background.unregister();
    manager.destroy();
  });

  it('uses an image child when the registered image target is a wrapper', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const container = document.createElement('div');
    const wrapper = document.createElement('div');
    const image = document.createElement('img');
    image.src = '/sample.webp';
    Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 100 });
    image.decode = vi.fn().mockResolvedValue(undefined);
    wrapper.append(image);
    container.append(wrapper);
    document.body.append(container);

    const scene = { children: [] } as unknown as Transform;
    const manager = createLayerManager({
      container,
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene,
      setContinuousAnimation: vi.fn(),
      setBackgroundAnimation: vi.fn(),
      setSampledTrailEnabled: vi.fn(),
      setPointerTrailEnabled: vi.fn(),
      shared: {
        u_time: { value: 0 },
        u_mouse: { value: [0, 0] },
        u_cursor: { value: [0, 0] },
        u_presence: { value: 0 },
        u_pointerTrail: { value: [] },
        u_sampledTrail: { value: [] },
      },
    });

    const layer = manager.register(wrapper, [{ type: 'bg-liquid' }], 'image');
    await vi.waitFor(() => {
      expect(createImageMediaLayer).toHaveBeenCalledWith(
        expect.objectContaining({ image, source: image.src }),
      );
    });

    expect(image).toHaveAttribute('data-web-gl-state', 'ready');
    layer.unregister();
    manager.destroy();
    container.remove();
  });

  it('keeps an overlay above an image when image decoding finishes later', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    const container = document.createElement('div');
    const imageWrapper = document.createElement('div');
    const image = document.createElement('img');
    const overlay = document.createElement('div');
    image.src = '/sample.webp';
    Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 100 });
    let finishImageDecode: (() => void) | undefined;
    image.decode = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishImageDecode = resolve;
        }),
    );
    imageWrapper.append(image);
    container.append(imageWrapper, overlay);
    document.body.append(container);

    const scene = { children: [] } as unknown as Transform;
    const manager = createLayerManager({
      container,
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene,
      setContinuousAnimation: vi.fn(),
      setBackgroundAnimation: vi.fn(),
      setSampledTrailEnabled: vi.fn(),
      setPointerTrailEnabled: vi.fn(),
      shared: {
        u_time: { value: 0 },
        u_mouse: { value: [0, 0] },
        u_cursor: { value: [0, 0] },
        u_presence: { value: 0 },
        u_pointerTrail: { value: [] },
        u_sampledTrail: { value: [] },
      },
    });

    manager.register(imageWrapper, [{ type: 'bg-liquid' }], 'image');
    manager.register(overlay, [{ type: 'bg-flow' }], 'container');
    await vi.waitFor(() => expect(scene.children).toHaveLength(1));
    const overlayMesh = scene.children[0];

    finishImageDecode?.();
    await vi.waitFor(() => expect(scene.children).toHaveLength(2));
    expect(scene.children[0]).not.toBe(overlayMesh);
    expect(scene.children[1]).toBe(overlayMesh);

    manager.destroy();
    container.remove();
  });

  it('applies each effect stage to preceding layers only', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.mocked(createImageMediaLayer).mockClear();
    vi.mocked(createProceduralMediaLayer).mockClear();
    vi.mocked(createTextMediaLayer).mockClear();

    const container = document.createElement('div');
    const image = document.createElement('img');
    const flowLayer = document.createElement('div');
    const text = document.createElement('div');
    const cursorEffect = document.createElement('div');
    image.src = '/sample.webp';
    Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 100 });
    image.decode = vi.fn().mockResolvedValue(undefined);
    text.textContent = 'Flowing Gradient';
    container.append(image, flowLayer, text, cursorEffect);
    document.body.append(container);

    const manager = createLayerManager({
      container,
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene: { children: [] } as unknown as Transform,
      setContinuousAnimation: vi.fn(),
      setBackgroundAnimation: vi.fn(),
      setSampledTrailEnabled: vi.fn(),
      setPointerTrailEnabled: vi.fn(),
      shared: {
        u_time: { value: 0 },
        u_mouse: { value: [0, 0] },
        u_cursor: { value: [0, 0] },
        u_presence: { value: 0 },
        u_pointerTrail: { value: [] },
        u_sampledTrail: { value: [] },
      },
    });

    manager.register(image, [], 'image');
    manager.register(flowLayer, [{ type: 'bg-flow' }], 'container');
    manager.register(text, [], 'text');
    manager.register(cursorEffect, [{ type: 'cursor-liquid' }], 'effect');

    await vi.waitFor(() => {
      expect(createImageMediaLayer).toHaveBeenCalled();
      expect(createProceduralMediaLayer).toHaveBeenCalled();
      expect(createTextMediaLayer).toHaveBeenCalled();
    });

    const latestImageEffects = vi.mocked(createImageMediaLayer).mock.calls.slice(-1)[0][0].effects;
    const latestFlowEffects = vi.mocked(createProceduralMediaLayer).mock.calls.slice(-1)[0][0].effects;
    const latestTextEffects = vi.mocked(createTextMediaLayer).mock.calls.slice(-1)[0][0].effects;

    expect(latestImageEffects.map((effect) => effect.id)).toEqual(['bg-flow', 'cursor-liquid']);
    expect(latestFlowEffects.map((effect) => effect.id)).toEqual(['bg-flow', 'cursor-liquid']);
    expect(latestTextEffects.map((effect) => effect.id)).toEqual(['cursor-liquid']);

    manager.destroy();
    container.remove();
  });
});
