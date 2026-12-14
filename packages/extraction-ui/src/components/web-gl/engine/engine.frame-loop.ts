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

type PointerState = {
  x: number;
  y: number;
  target: number;
  presence: number;
  seen: boolean;
};

type TrailAnchor = {
  x: number;
  y: number;
  initialized: boolean;
};

type PointerTrailPoint = {
  x: number;
  y: number;
  age: number;
  velocity: number;
};

type SampledTrailPoint = {
  x: number;
  y: number;
  age: number;
};

function agePoints<T extends { age: number }>(points: T[], deltaTime: number) {
  points.forEach((point) => {
    point.age += deltaTime;
  });
}

function removeExpiredPoints<T extends { age: number }>(points: T[], lifetime: number) {
  while (points.length > 0 && points[points.length - 1].age >= lifetime) {
    points.pop();
  }
}

function limitTrailLength<T>(points: T[], limit: number) {
  if (points.length > limit) points.length = limit;
}

function clearPointerTrailData(data: number[]) {
  for (let index = 2; index < data.length; index += 4) {
    data[index] = POINTER_TRAIL_LIFETIME + 1;
  }
}

function clearSampledTrailData(data: number[]) {
  for (let index = 2; index < data.length; index += 4) {
    data[index] = SAMPLED_TRAIL_LIFETIME + 1;
  }
}

function syncPointerTrailData(data: number[], points: PointerTrailPoint[]) {
  for (let index = 0; index < POINTER_TRAIL_POINT_COUNT; index += 1) {
    const offset = index * 4;
    const point = points[index];
    data[offset] = point?.x ?? 0;
    data[offset + 1] = point?.y ?? 0;
    data[offset + 2] = point?.age ?? POINTER_TRAIL_LIFETIME + 1;
    data[offset + 3] = point?.velocity ?? 0;
  }
}

function syncSampledTrailData(data: number[], points: SampledTrailPoint[]) {
  for (let index = 0; index < SAMPLED_TRAIL_POINT_COUNT; index += 1) {
    const offset = index * 4;
    const point = points[index];
    data[offset] = point?.x ?? 0;
    data[offset + 1] = point?.y ?? 0;
    data[offset + 2] = point?.age ?? SAMPLED_TRAIL_LIFETIME + 1;
    data[offset + 3] = point ? 1 : 0;
  }
}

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
  const pointer: PointerState = { x: 0, y: 0, target: 0, presence: 0, seen: false };
  const trailPoints: PointerTrailPoint[] = [];
  const sampledTrailPoints: SampledTrailPoint[] = [];
  const trailData = uniforms.u_pointerTrail.value;
  const sampledTrailData = uniforms.u_sampledTrail.value;
  const framePointer: FramePointer = { x: 0, y: 0, active: false };

  let width = 0;
  let height = 0;
  let trailAnchor: TrailAnchor = { x: 0, y: 0, initialized: false };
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

  clearPointerTrailData(trailData);
  clearSampledTrailData(sampledTrailData);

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

  const updateMouseAndPresence = (deltaTime: number) => {
    const mouse = uniforms.u_mouse.value;
    const smoothing = 1 - Math.pow(MOUSE_DECAY, deltaTime);
    mouse[0] += (pointer.x - mouse[0]) * smoothing;
    mouse[1] += (pointer.y - mouse[1]) * smoothing;

    const presenceSmoothing = Math.min(1, deltaTime * PRESENCE_RESPONSE);
    pointer.presence += (pointer.target - pointer.presence) * presenceSmoothing;
    uniforms.u_time.value += deltaTime;
    uniforms.u_presence.value = pointer.presence;
  };

  const updateSampledTrail = (deltaTime: number) => {
    if (!sampledTrailEnabled || pointer.target <= 0) return;

    const sampledMovement = Math.hypot(
      pointer.x - previousSampledPointer.x,
      pointer.y - previousSampledPointer.y,
    );
    sampledTrailElapsed += deltaTime;
    sampledTrailDistance += sampledMovement;

    if (sampledTrailElapsed < SAMPLED_TRAIL_SAMPLE_INTERVAL) return;

    if (sampledTrailDistance >= 0.1) {
      sampledTrailPoints.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      limitTrailLength(sampledTrailPoints, SAMPLED_TRAIL_POINT_COUNT);
      sampledTrailDistance = 0;
    }

    sampledTrailElapsed %= SAMPLED_TRAIL_SAMPLE_INTERVAL;
  };

  const updatePointerTrail = (mouse: number[], velocity: number) => {
    if (!pointerTrailEnabled || pointer.target <= 0 || !trailAnchor.initialized) return;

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
      limitTrailLength(trailPoints, POINTER_TRAIL_POINT_COUNT);
      spawnDistance = Math.hypot(mouse[0] - trailAnchor.x, mouse[1] - trailAnchor.y);
    }

    if (spawnCount === POINTER_TRAIL_MAX_SPAWNS_PER_FRAME) {
      trailAnchor.x = mouse[0];
      trailAnchor.y = mouse[1];
    }
  };

  const updateUniforms = (deltaTime: number) => {
    updateMouseAndPresence(deltaTime);

    const mouse = uniforms.u_mouse.value;
    const movement = Math.hypot(mouse[0] - previousMouse.x, mouse[1] - previousMouse.y);
    const velocity = Math.min(movement / Math.max(deltaTime * POINTER_TRAIL_MAX_VELOCITY, 1), 1);
    previousMouse.x = mouse[0];
    previousMouse.y = mouse[1];

    updateSampledTrail(deltaTime);
    previousSampledPointer.x = pointer.x;
    previousSampledPointer.y = pointer.y;
    updatePointerTrail(mouse, velocity);

    agePoints(trailPoints, deltaTime);
    agePoints(sampledTrailPoints, deltaTime);
    removeExpiredPoints(trailPoints, POINTER_TRAIL_LIFETIME);
    removeExpiredPoints(sampledTrailPoints, SAMPLED_TRAIL_LIFETIME);
    syncPointerTrailData(trailData, trailPoints);
    syncSampledTrailData(sampledTrailData, sampledTrailPoints);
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

    const active = hasActiveAnimation();
    if (dirty || active) renderNow();
    if (active) requestFrame();
  };

  const onPointerLeave = () => {
    pointer.target = 0;
    requestFrame();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType === 'touch') onPointerLeave();
  };

  const resetPointerEntry = (x: number, y: number) => {
    sampledTrailPoints.length = 0;
    uniforms.u_mouse.value[0] = x;
    uniforms.u_mouse.value[1] = y;
    trailAnchor = { x, y, initialized: true };
    previousMouse = { x, y };
    previousSampledPointer = { x, y };
    sampledTrailElapsed = SAMPLED_TRAIL_SAMPLE_INTERVAL;
    sampledTrailDistance = 0;
    pointer.seen = true;
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect();

    pointer.x = event.clientX - rect.left - container.clientLeft - width / 2;
    pointer.y = -(event.clientY - rect.top - container.clientTop - height / 2);
    uniforms.u_cursor.value[0] = pointer.x;
    uniforms.u_cursor.value[1] = pointer.y;

    if (!pointer.seen || pointer.target === 0) {
      resetPointerEntry(pointer.x, pointer.y);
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
    if (!visible) return cancelFrame();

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
      if (enabled) return requestFrame();

      sampledTrailPoints.length = 0;
      sampledTrailElapsed = SAMPLED_TRAIL_SAMPLE_INTERVAL;
      sampledTrailDistance = 0;
      clearSampledTrailData(sampledTrailData);
    },
    setPointerTrailEnabled(enabled: boolean) {
      pointerTrailEnabled = enabled;
      if (!enabled) {
        trailPoints.length = 0;
        clearPointerTrailData(trailData);
        return;
      }

      if (pointer.seen && pointer.target > 0) {
        trailAnchor.x = uniforms.u_mouse.value[0];
        trailAnchor.y = uniforms.u_mouse.value[1];
        trailAnchor.initialized = true;
      }
      requestFrame();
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
