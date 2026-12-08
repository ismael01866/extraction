import type {
  DistortionEffectConfig,
  GlowEffectConfig,
  RepelEffectConfig,
  SceneEffectDefinition,
  SceneEffectRegistry,
} from '../scene.types';

const glowEffect: SceneEffectDefinition<GlowEffectConfig> = {
  init: ({ element }) => {
    const originalFilter = element.style.getPropertyValue('filter');
    const originalFilterPriority = element.style.getPropertyPriority('filter');
    const originalWillChange = element.style.getPropertyValue('will-change');
    const originalWillChangePriority = element.style.getPropertyPriority('will-change');

    element.style.setProperty('will-change', 'filter');

    return {
      update: (time) => {
        const intensity = 0.5 + Math.sin(time * 0.002) * 0.15;

        element.style.setProperty(
          'filter',
          `drop-shadow(0 0 12px rgba(255, 255, 255, ${intensity}))`,
        );
      },
      destroy: () => {
        if (originalFilter) {
          element.style.setProperty('filter', originalFilter, originalFilterPriority);
        } else {
          element.style.removeProperty('filter');
        }

        if (originalWillChange) {
          element.style.setProperty('will-change', originalWillChange, originalWillChangePriority);
        } else {
          element.style.removeProperty('will-change');
        }
      },
    };
  },
};

const repelEffect: SceneEffectDefinition<RepelEffectConfig> = {
  init: ({ element, transform }, config) => {
    const key = Symbol('repel');

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      const x = event.clientX - (bounds.left + bounds.width / 2);
      const y = event.clientY - (bounds.top + bounds.height / 2);

      const distance = Math.hypot(x, y) || 1;
      const force = Math.max(0, 1 - distance / 200) * config.strength;

      transform.set(key, {
        translateX: (-x / distance) * force * 20,
        translateY: (-y / distance) * force * 20,
      });
    };

    const handlePointerLeave = () => transform.remove(key);

    element.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointermove', handlePointerMove);

    return {
      destroy: () => {
        window.removeEventListener('pointermove', handlePointerMove);
        element.removeEventListener('pointerleave', handlePointerLeave);
        transform.remove(key);
      },
    };
  },
};

const distortionEffect: SceneEffectDefinition<DistortionEffectConfig> = {
  init: ({ element, transform }, config) => {
    const key = Symbol('distortion');

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();

      if (!bounds.width) return;

      const x = (event.clientX - bounds.left) / bounds.width;
      const intensity = Math.sin(x * Math.PI * 2) * config.intensity;

      transform.set(key, {
        skewX: intensity,
      });
    };

    window.addEventListener('pointermove', handlePointerMove);

    return {
      destroy: () => {
        window.removeEventListener('pointermove', handlePointerMove);
        transform.remove(key);
      },
    };
  },
};

export const effects = {
  glow: glowEffect,
  repel: repelEffect,
  distortion: distortionEffect,
} satisfies SceneEffectRegistry;
