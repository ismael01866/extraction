import type { createWebGLEngine } from './engine/core/engine';
import type { LayerType } from './engine/shared/types';
import type { WebGLEffectConfig } from './web-gl.types';

type Engine = ReturnType<typeof createWebGLEngine>;

type Entry = {
  effect: WebGLEffectConfig[];
  target: LayerType;
  unregister?: () => void;
  update?: (effect: WebGLEffectConfig[]) => void;
};

export function createWebGLRegistry() {
  let engine: Engine | null = null;
  const entries = new Map<HTMLElement, Entry>();

  return {
    register(element: HTMLElement, effect: WebGLEffectConfig[], target: LayerType) {
      entries.get(element)?.unregister?.();

      const entry: Entry = { effect, target };
      entries.set(element, entry);

      if (engine) {
        const handle = engine.register(element, effect, target);
        entry.unregister = handle.unregister;
        entry.update = handle.update;
      }
    },

    update(element: HTMLElement, effect: WebGLEffectConfig[]) {
      const entry = entries.get(element);
      if (!entry) return;
      entry.effect = effect;
      entry.update?.(effect);
    },

    unregister(element: HTMLElement) {
      entries.get(element)?.unregister?.();
      entries.delete(element);
    },

    attach(next: Engine) {
      engine = next;
      entries.forEach((entry, element) => {
        const handle = next.register(element, entry.effect, entry.target);
        entry.unregister = handle.unregister;
        entry.update = handle.update;
      });
    },

    detach() {
      engine = null;
      entries.forEach((entry) => {
        entry.unregister?.();
        entry.unregister = undefined;
        entry.update = undefined;
      });
    },
  };
}
