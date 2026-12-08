export type SharedUniforms = {
  u_time: { value: number };
  u_mouse: { value: number[] };
  u_presence: { value: number };
};

export function createFrameLoop({
  container,
  uniforms,
  render,
}: {
  container: HTMLElement;
  uniforms: SharedUniforms;
  render: () => void;
}) {
  const pointer = { x: 0, y: 0, target: 0, presence: 0, seen: false };

  let width = 0;
  let height = 0;
  let frame = 0;
  let lastFrameTime = 0;
  let dirty = true;
  let visible = false;
  let destroyed = false;

  function requestFrame() {
    if (!visible || frame || destroyed) return;

    lastFrameTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const tick = (now: number) => {
    frame = 0;
    if (!visible || destroyed) return;

    const deltaTime = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    const mouse = uniforms.u_mouse.value;
    const smoothing = 1 - Math.pow(0.001, deltaTime);
    mouse[0] += (pointer.x - mouse[0]) * smoothing;
    mouse[1] += (pointer.y - mouse[1]) * smoothing;

    pointer.presence += (pointer.target - pointer.presence) * Math.min(1, deltaTime * 6);
    uniforms.u_time.value += deltaTime;
    uniforms.u_presence.value = pointer.presence;

    if (dirty || pointer.presence > 0.001) renderNow();
    if (pointer.target > 0 || pointer.presence > 0.001) requestFrame();
  };

  const renderNow = () => {
    render();
    dirty = false;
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

    if (!pointer.seen) {
      uniforms.u_mouse.value[0] = pointer.x;
      uniforms.u_mouse.value[1] = pointer.y;
      pointer.seen = true;
    }

    pointer.target = 1;
    requestFrame();
  };

  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerdown', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('pointercancel', onPointerLeave);

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    if (destroyed) return;
    visible = Boolean(entry?.isIntersecting);

    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }

    dirty = true;

    renderNow();
    requestFrame();
  });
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
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      visibilityObserver.disconnect();

      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('pointercancel', onPointerLeave);
    },
  };
}
