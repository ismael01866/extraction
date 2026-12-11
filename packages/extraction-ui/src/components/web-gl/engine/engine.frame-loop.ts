import {
  POINTER_TRAIL_LIFETIME,
  POINTER_TRAIL_MAX_SPAWNS_PER_FRAME,
  POINTER_TRAIL_MAX_VELOCITY,
  POINTER_TRAIL_MIN_DISTANCE,
  POINTER_TRAIL_POINT_COUNT,
  SAMPLED_TRAIL_LIFETIME,
  SAMPLED_TRAIL_POINT_COUNT,
  SAMPLED_TRAIL_SAMPLE_INTERVAL,
} from './engine.constants';
import type { FramePointer, SharedUniforms } from './engine.types';

const MAX_FRAME_DELTA = 0.05;
const MOUSE_DECAY = 0.001;
const PRESENCE_RESPONSE = 6;
const PRESENCE_THRESHOLD = 0.001;

export function createFrameLoop({
  container,
  uniforms,
  render,
  updateFrame,
}: {
  container: HTMLElement;
  uniforms: SharedUniforms;
  render: () => void;
  updateFrame?: (deltaTime: number, pointer: FramePointer) => boolean;
}) {
  const pointer = { x: 0, y: 0, target: 0, presence: 0, seen: false };
  const trailPoints: { x: number; y: number; age: number; velocity: number }[] = [];
  const sampledTrailPoints: { x: number; y: number; age: number }[] = [];
  const trailData = uniforms.u_pointerTrail.value;
  const sampledTrailData = uniforms.u_sampledTrail.value;
  const framePointer: FramePointer = { x: 0, y: 0, active: false };

  let width = 0;
  let height = 0;
  let trailAnchor = { x: 0, y: 0, initialized: false };
  let previousMouse = { x: 0, y: 0 };
  let previousSampledPointer = { x: 0, y: 0 };
  let sampledTrailElapsed = SAMPLED_TRAIL_SAMPLE_INTERVAL;
  let sampledTrailDistance = 0;
  let continuousAnimation = false;
  let backgroundAnimation = false;
  let pointerTrailEnabled = false;
  let sampledTrailEnabled = false;
  let frame = 0;
  let lastFrameTime = 0;
  let dirty = true;
  let visible = false;
  let destroyed = false;
  let mediaAnimationActive = false;

  for (let index = 2; index < trailData.length; index += 4) {
    trailData[index] = POINTER_TRAIL_LIFETIME + 1;
  }
  for (let index = 2; index < sampledTrailData.length; index += 4) {
    sampledTrailData[index] = SAMPLED_TRAIL_LIFETIME + 1;
  }

  const renderNow = () => {
    render();
    dirty = false;
  };

  const cancelFrame = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const requestFrame = () => {
    if (!visible || frame || destroyed) return;

    lastFrameTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const updateUniforms = (deltaTime: number) => {
    const mouse = uniforms.u_mouse.value;
    const smoothing = 1 - Math.pow(MOUSE_DECAY, deltaTime);
    mouse[0] += (pointer.x - mouse[0]) * smoothing;
    mouse[1] += (pointer.y - mouse[1]) * smoothing;

    const presenceSmoothing = Math.min(1, deltaTime * PRESENCE_RESPONSE);
    pointer.presence += (pointer.target - pointer.presence) * presenceSmoothing;
    uniforms.u_time.value += deltaTime;
    uniforms.u_presence.value = pointer.presence;

    const movementX = mouse[0] - previousMouse.x;
    const movementY = mouse[1] - previousMouse.y;
    const movement = Math.hypot(movementX, movementY);
    const velocity = Math.min(movement / Math.max(deltaTime * POINTER_TRAIL_MAX_VELOCITY, 1), 1);
    previousMouse.x = mouse[0];
    previousMouse.y = mouse[1];

    if (sampledTrailEnabled && pointer.target > 0) {
      const sampledMovement = Math.hypot(
        pointer.x - previousSampledPointer.x,
        pointer.y - previousSampledPointer.y,
      );
      sampledTrailElapsed += deltaTime;
      sampledTrailDistance += sampledMovement;

      if (sampledTrailElapsed >= SAMPLED_TRAIL_SAMPLE_INTERVAL) {
        if (sampledTrailDistance >= 0.1) {
          sampledTrailPoints.unshift({
            x: pointer.x,
            y: pointer.y,
            age: 0,
          });
          if (sampledTrailPoints.length > SAMPLED_TRAIL_POINT_COUNT) {
            sampledTrailPoints.length = SAMPLED_TRAIL_POINT_COUNT;
          }
          sampledTrailDistance = 0;
        }

        sampledTrailElapsed %= SAMPLED_TRAIL_SAMPLE_INTERVAL;
      }
    }
    previousSampledPointer.x = pointer.x;
    previousSampledPointer.y = pointer.y;

    if (pointerTrailEnabled && pointer.target > 0 && trailAnchor.initialized) {
      let spawnDistance = Math.hypot(mouse[0] - trailAnchor.x, mouse[1] - trailAnchor.y);
      let spawnCount = 0;

      while (
        spawnDistance >= POINTER_TRAIL_MIN_DISTANCE &&
        spawnCount < POINTER_TRAIL_MAX_SPAWNS_PER_FRAME
      ) {
        const progress = POINTER_TRAIL_MIN_DISTANCE / spawnDistance;
        trailAnchor.x += (mouse[0] - trailAnchor.x) * progress;
        trailAnchor.y += (mouse[1] - trailAnchor.y) * progress;
        trailPoints.unshift({
          x: trailAnchor.x,
          y: trailAnchor.y,
          age: 0,
          velocity,
        });
        spawnCount += 1;

        if (trailPoints.length > POINTER_TRAIL_POINT_COUNT) {
          trailPoints.length = POINTER_TRAIL_POINT_COUNT;
        }

        spawnDistance = Math.hypot(mouse[0] - trailAnchor.x, mouse[1] - trailAnchor.y);
      }

      if (spawnCount === POINTER_TRAIL_MAX_SPAWNS_PER_FRAME) {
        trailAnchor.x = mouse[0];
        trailAnchor.y = mouse[1];
      }
    }

    trailPoints.forEach((point) => {
      point.age += deltaTime;
    });
    sampledTrailPoints.forEach((point) => {
      point.age += deltaTime;
    });

    while (
      trailPoints.length > 0 &&
      trailPoints[trailPoints.length - 1].age >= POINTER_TRAIL_LIFETIME
    ) {
      trailPoints.pop();
    }
    while (
      sampledTrailPoints.length > 0 &&
      sampledTrailPoints[sampledTrailPoints.length - 1].age >= SAMPLED_TRAIL_LIFETIME
    ) {
      sampledTrailPoints.pop();
    }

    for (let index = 0; index < POINTER_TRAIL_POINT_COUNT; index += 1) {
      const offset = index * 4;
      const point = trailPoints[index];
      trailData[offset] = point?.x ?? 0;
      trailData[offset + 1] = point?.y ?? 0;
      trailData[offset + 2] = point?.age ?? POINTER_TRAIL_LIFETIME + 1;
      trailData[offset + 3] = point?.velocity ?? 0;
    }
    for (let index = 0; index < SAMPLED_TRAIL_POINT_COUNT; index += 1) {
      const offset = index * 4;
      const point = sampledTrailPoints[index];
      sampledTrailData[offset] = point?.x ?? 0;
      sampledTrailData[offset + 1] = point?.y ?? 0;
      sampledTrailData[offset + 2] = point?.age ?? SAMPLED_TRAIL_LIFETIME + 1;
      sampledTrailData[offset + 3] = point ? 1 : 0;
    }
  };

  const isPointerMoving = () => {
    const mouse = uniforms.u_mouse.value;
    return Math.hypot(pointer.x - mouse[0], pointer.y - mouse[1]) > 0.1;
  };

  const isPresenceChanging = () => Math.abs(pointer.target - pointer.presence) > PRESENCE_THRESHOLD;

  const hasActiveAnimation = () =>
    isPointerMoving() ||
    isPresenceChanging() ||
    backgroundAnimation ||
    (continuousAnimation && pointer.presence > PRESENCE_THRESHOLD) ||
    (pointerTrailEnabled && trailPoints.length > 0) ||
    (sampledTrailEnabled && sampledTrailPoints.length > 0) ||
    mediaAnimationActive;

  const tick = (now: number) => {
    frame = 0;
    if (!visible || destroyed) return;

    const deltaTime = Math.min((now - lastFrameTime) / 1000, MAX_FRAME_DELTA);
    lastFrameTime = now;
    updateUniforms(deltaTime);
    framePointer.x = pointer.x;
    framePointer.y = pointer.y;
    framePointer.active = pointer.target > 0;
    mediaAnimationActive = updateFrame?.(deltaTime, framePointer) ?? false;

    if (dirty || hasActiveAnimation()) renderNow();
    if (hasActiveAnimation()) requestFrame();
  };

  const onPointerLeave = () => {
    pointer.target = 0;
    requestFrame();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType === 'touch') onPointerLeave();
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect();

    pointer.x = event.clientX - rect.left - container.clientLeft - width / 2;
    pointer.y = -(event.clientY - rect.top - container.clientTop - height / 2);
    uniforms.u_cursor.value[0] = pointer.x;
    uniforms.u_cursor.value[1] = pointer.y;

    if (!pointer.seen || pointer.target === 0) {
      sampledTrailPoints.length = 0;
      uniforms.u_mouse.value[0] = pointer.x;
      uniforms.u_mouse.value[1] = pointer.y;
      trailAnchor.x = pointer.x;
      trailAnchor.y = pointer.y;
      trailAnchor.initialized = true;
      previousMouse.x = pointer.x;
      previousMouse.y = pointer.y;
      previousSampledPointer.x = pointer.x;
      previousSampledPointer.y = pointer.y;
      sampledTrailElapsed = SAMPLED_TRAIL_SAMPLE_INTERVAL;
      sampledTrailDistance = 0;
      pointer.seen = true;
    } else if (!trailAnchor.initialized && pointerTrailEnabled) {
      trailAnchor.x = uniforms.u_mouse.value[0];
      trailAnchor.y = uniforms.u_mouse.value[1];
      trailAnchor.initialized = true;
    }

    pointer.target = 1;
    requestFrame();
  };

  const onVisibilityChange = ([entry]: IntersectionObserverEntry[]) => {
    if (destroyed) return;
    visible = Boolean(entry?.isIntersecting);

    if (!visible) {
      cancelFrame();
      return;
    }

    dirty = true;
    renderNow();
    requestFrame();
  };

  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerdown', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('pointercancel', onPointerLeave);

  const visibilityObserver = new IntersectionObserver(onVisibilityChange);
  visibilityObserver.observe(container);

  return {
    renderNow,
    invalidate() {
      dirty = true;
      requestFrame();
    },
    setSize(nextWidth: number, nextHeight: number) {
      width = nextWidth;
      height = nextHeight;
    },
    setContinuousAnimation(enabled: boolean) {
      continuousAnimation = enabled;
      if (enabled) requestFrame();
    },
    setBackgroundAnimation(enabled: boolean) {
      backgroundAnimation = enabled;
      if (enabled) requestFrame();
    },
    setSampledTrailEnabled(enabled: boolean) {
      sampledTrailEnabled = enabled;
      if (!enabled) {
        sampledTrailPoints.length = 0;
        sampledTrailElapsed = SAMPLED_TRAIL_SAMPLE_INTERVAL;
        sampledTrailDistance = 0;
        for (let index = 2; index < sampledTrailData.length; index += 4) {
          sampledTrailData[index] = SAMPLED_TRAIL_LIFETIME + 1;
        }
      } else {
        requestFrame();
      }
    },
    setPointerTrailEnabled(enabled: boolean) {
      pointerTrailEnabled = enabled;
      if (!enabled) {
        trailPoints.length = 0;
        for (let index = 2; index < trailData.length; index += 4) {
          trailData[index] = POINTER_TRAIL_LIFETIME + 1;
        }
      } else {
        if (pointer.seen && pointer.target > 0) {
          trailAnchor.x = uniforms.u_mouse.value[0];
          trailAnchor.y = uniforms.u_mouse.value[1];
          trailAnchor.initialized = true;
        }
        requestFrame();
      }
    },
    destroy() {
      destroyed = true;
      cancelFrame();
      visibilityObserver.disconnect();

      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('pointercancel', onPointerLeave);
    },
  };
}
