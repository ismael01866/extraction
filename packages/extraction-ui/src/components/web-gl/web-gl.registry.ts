import type { createWebGlEngine } from './engine/engine';
import type { MediaType } from './engine/engine.types';
import type { WebGlEffectConfig } from './web-gl.types';

type Engine = ReturnType<typeof createWebGlEngine>;

type Entry = {
  effect: WebGlEffectConfig[];
  target: MediaType;
  unregister?: () => void;
  update?: (effect: WebGlEffectConfig[]) => void;
};

export function createWebGlRegistry() {
  let engine: Engine | null = null;
  const entries = new Map<HTMLElement, Entry>();

  return {
    register(element: HTMLElement, effect: WebGlEffectConfig[], target: MediaType) {
      entries.get(element)?.unregister?.();

      const entry: Entry = { effect, target };
      entries.set(element, entry);

      if (engine) {
        const handle = engine.register(element, effect, target);
        entry.unregister = handle.unregister;
        entry.update = handle.update;
      }
    },

    update(element: HTMLElement, effect: WebGlEffectConfig[]) {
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
