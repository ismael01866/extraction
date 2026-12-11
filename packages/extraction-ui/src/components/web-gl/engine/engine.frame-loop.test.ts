import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  POINTER_TRAIL_POINT_COUNT,
  SAMPLED_TRAIL_POINT_COUNT,
} from './engine.constants';
import { createFrameLoop } from './engine.frame-loop';
import type { SharedUniforms } from './engine.types';

type TestIntersectionCallback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void;
type TestFrameCallback = (timestamp: number) => void;

class TestIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin = '0px';
  readonly thresholds: ReadonlyArray<number> = [];

  constructor(private readonly callback: TestIntersectionCallback) {}

  observe(target: Element) {
    const rect = target.getBoundingClientRect();
    const entry: IntersectionObserverEntry = {
      boundingClientRect: rect,
      intersectionRatio: 1,
      intersectionRect: rect,
      isIntersecting: true,
      rootBounds: null,
      target,
      time: 0,
    };

    this.callback([entry], this);
  }

  unobserve() {}

  disconnect() {}

  takeRecords() {
    return [];
  }
}

describe('createFrameLoop', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('records sampled trail positions and clears the path on pointer re-entry', () => {
    const frameCallbacks: TestFrameCallback[] = [];
    let frameId = 0;
    let now = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: TestFrameCallback) => {
      frameCallbacks.push(callback);
      frameId += 1;
      return frameId;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);

    const uniforms: SharedUniforms = {
      u_time: { value: 0 },
      u_mouse: { value: [0, 0] },
      u_cursor: { value: [0, 0] },
      u_presence: { value: 0 },
      u_pointerTrail: { value: Array(POINTER_TRAIL_POINT_COUNT * 4).fill(0) },
      u_sampledTrail: { value: Array(SAMPLED_TRAIL_POINT_COUNT * 4).fill(0) },
    };
    const container = document.createElement('div');
    const frameLoop = createFrameLoop({
      container,
      uniforms,
      render: vi.fn(),
    });

    frameLoop.setSize(400, 200);
    frameLoop.setPointerTrailEnabled(true);
    frameLoop.setSampledTrailEnabled(true);
    container.dispatchEvent(new MouseEvent('pointermove', { clientX: 200, clientY: 100 }));
    advanceFrame(16);

    container.dispatchEvent(new MouseEvent('pointermove', { clientX: 300, clientY: 110 }));
    advanceFrame(32);
    expect(uniforms.u_cursor.value).toEqual([100, -10]);
    expect(uniforms.u_mouse.value[0]).toBeLessThan(100);
    advanceFrame(48);

    expect(uniforms.u_pointerTrail.value[0]).toBeGreaterThan(uniforms.u_pointerTrail.value[4]);
    expect(uniforms.u_pointerTrail.value[2]).toBeGreaterThan(0);
    expect(uniforms.u_pointerTrail.value[6]).toBeGreaterThan(0);
    expect(uniforms.u_sampledTrail.value[0]).toBe(100);

    container.dispatchEvent(new Event('pointerleave'));
    advanceFrame(64);

    expect(uniforms.u_pointerTrail.value[2]).toBeGreaterThan(0);

    container.dispatchEvent(new MouseEvent('pointermove', { clientX: 400, clientY: 100 }));
    advanceFrame(80);

    expect(uniforms.u_sampledTrail.value[3]).toBe(0);

    frameLoop.destroy();

    function advanceFrame(timestamp: number) {
      now = timestamp;
      const callback = frameCallbacks.shift();
      expect(callback).toBeDefined();
      callback?.(timestamp);
    }
  });

  it('continues rendering while a media field decays', () => {
    const frameCallbacks: TestFrameCallback[] = [];
    let frameId = 0;
    let now = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: TestFrameCallback) => {
      frameCallbacks.push(callback);
      frameId += 1;
      return frameId;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);

    const uniforms: SharedUniforms = {
      u_time: { value: 0 },
      u_mouse: { value: [0, 0] },
      u_cursor: { value: [0, 0] },
      u_presence: { value: 0 },
      u_pointerTrail: { value: Array(POINTER_TRAIL_POINT_COUNT * 4).fill(0) },
      u_sampledTrail: { value: Array(SAMPLED_TRAIL_POINT_COUNT * 4).fill(0) },
    };
    const container = document.createElement('div');
    const render = vi.fn();
    const updateFrame = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    const frameLoop = createFrameLoop({
      container,
      uniforms,
      render,
      updateFrame,
    });

    advanceFrame(16);
    advanceFrame(32);

    expect(updateFrame).toHaveBeenCalledTimes(2);
    expect(render).toHaveBeenCalledTimes(2);
    frameLoop.destroy();

    function advanceFrame(timestamp: number) {
      now = timestamp;
      const callback = frameCallbacks.shift();
      expect(callback).toBeDefined();
      callback?.(timestamp);
    }
  });

  it('stops scheduling frames after a pointer trail settles', () => {
    const callbacks: TestFrameCallback[] = [];
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: TestFrameCallback) => {
      callbacks.push(callback);
      return callbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);

    const uniforms: SharedUniforms = {
      u_time: { value: 0 },
      u_mouse: { value: [0, 0] },
      u_cursor: { value: [0, 0] },
      u_presence: { value: 0 },
      u_pointerTrail: { value: Array(POINTER_TRAIL_POINT_COUNT * 4).fill(0) },
      u_sampledTrail: { value: Array(SAMPLED_TRAIL_POINT_COUNT * 4).fill(0) },
    };
    const container = document.createElement('div');
    const loop = createFrameLoop({ container, uniforms, render: vi.fn() });
    loop.setSize(400, 200);
    loop.setPointerTrailEnabled(true);
    container.dispatchEvent(new MouseEvent('pointermove', { clientX: 200, clientY: 100 }));
    container.dispatchEvent(new MouseEvent('pointermove', { clientX: 300, clientY: 100 }));

    for (let index = 0; index < 200 && callbacks.length > 0; index += 1) {
      now += 16;
      callbacks.shift()?.(now);
    }

    expect(callbacks).toHaveLength(0);
    expect(uniforms.u_pointerTrail.value.every((value, index) => index % 4 !== 3 || value === 0)).toBe(
      true,
    );
    loop.destroy();
  });

  it('runs background animation without a pointer and stops when disabled', () => {
    const callbacks: TestFrameCallback[] = [];
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: TestFrameCallback) => {
      callbacks.push(callback);
      return callbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);

    const uniforms: SharedUniforms = {
      u_time: { value: 0 },
      u_mouse: { value: [0, 0] },
      u_cursor: { value: [0, 0] },
      u_presence: { value: 0 },
      u_pointerTrail: { value: Array(POINTER_TRAIL_POINT_COUNT * 4).fill(0) },
      u_sampledTrail: { value: Array(SAMPLED_TRAIL_POINT_COUNT * 4).fill(0) },
    };
    const render = vi.fn();
    const loop = createFrameLoop({ container: document.createElement('div'), uniforms, render });

    loop.setBackgroundAnimation(true);
    advanceFrame(16);
    advanceFrame(32);
    expect(uniforms.u_presence.value).toBe(0);
    expect(uniforms.u_time.value).toBeGreaterThan(0);
    expect(render).toHaveBeenCalledTimes(3);

    loop.setBackgroundAnimation(false);
    advanceFrame(48);
    expect(callbacks).toHaveLength(0);
    loop.setBackgroundAnimation(true);
    expect(callbacks).toHaveLength(1);
    loop.destroy();

    function advanceFrame(timestamp: number) {
      now = timestamp;
      const callback = callbacks.shift();
      expect(callback).toBeDefined();
      callback?.(timestamp);
    }
  });
});
