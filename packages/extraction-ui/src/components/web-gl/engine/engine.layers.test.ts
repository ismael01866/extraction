import type { Renderer, Transform } from 'ogl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createImageMediaLayer } from './engine.media';
import { createLayerManager } from './engine.layers';
import type { SharedUniforms } from './engine.types';

vi.mock('./engine.media', () => ({
  createImageMediaLayer: vi.fn((options: { image: HTMLImageElement; source: string }) => ({
    source: options.source,
    updateLayout() {},
    updateEffects() {},
    updateFrame() {
      return false;
    },
    dispose() {},
  })),
  createProceduralMediaLayer: vi.fn(),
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

    const manager = createLayerManager({
      container,
      dpr: 1,
      invalidate: vi.fn(),
      renderNow: vi.fn(),
      renderer: {} as Renderer,
      scene: {} as Transform,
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
});
