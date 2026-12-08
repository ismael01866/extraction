import type { Renderer, Transform } from 'ogl';

import type { WebGlEffectConfig } from '../web-gl.types';
import { resolveEffects } from './compose';
import type { ResolvedEffect } from './compose';
import type { SharedUniforms } from './engine.frame-loop';
import { createMediaLayer } from './engine.media';
import type { MediaLayer } from './engine.media';
import { isWithin } from './engine.utils';

type EffectLayer = {
  element: HTMLElement;
  effects: ResolvedEffect[];
  images: Map<HTMLImageElement, MediaLayer>;
  pending: Set<HTMLImageElement>;
  mutationObserver: MutationObserver;
  resizeObserver: ResizeObserver;
  disposed: boolean;
};

export function createLayerManager({
  container,
  invalidate,
  renderNow,
  renderer,
  scene,
  shared,
}: {
  container: HTMLElement;
  invalidate: () => void;
  renderNow: () => void;
  renderer: Renderer;
  scene: Transform;
  shared: SharedUniforms;
}) {
  const layers = new Set<EffectLayer>();
  let destroyed = false;

  const removeLayer = (layer: EffectLayer) => {
    if (layer.disposed) return;
    layer.disposed = true;
    layer.mutationObserver.disconnect();
    layer.resizeObserver.disconnect();
    layer.images.forEach((media) => media.dispose());
    layer.images.clear();
    layer.pending.clear();
    layers.delete(layer);
    invalidate();
  };

  const addMedia = async (layer: EffectLayer, image: HTMLImageElement) => {
    if (layer.images.has(image) || layer.pending.has(image)) return;
    layer.pending.add(image);
    const source = image.currentSrc || image.src;
    let media: MediaLayer | null = null;

    try {
      await image.decode().catch(() => undefined);
      if (
        destroyed ||
        layer.disposed ||
        !layers.has(layer) ||
        !isWithin(layer.element, image) ||
        !image.naturalWidth ||
        source !== (image.currentSrc || image.src)
      ) {
        return;
      }

      media = createMediaLayer({
        container,
        effects: layer.effects,
        image,
        renderer,
        scene,
        shared,
        source,
      });
      if (!media) return;

      renderNow();
      layer.images.set(image, media);
      image.setAttribute('data-web-gl-state', 'ready');
    } catch (error) {
      media?.dispose();
      // eslint-disable-next-line no-console
      console.warn('[WebGl] Could not render this image; leaving it in the DOM.', error);
    } finally {
      layer.pending.delete(image);
      if (
        !destroyed &&
        !layer.disposed &&
        isWithin(layer.element, image) &&
        image.naturalWidth > 0 &&
        source !== (image.currentSrc || image.src)
      ) {
        void addMedia(layer, image);
      }
    }
  };

  const refreshImages = (layer: EffectLayer) => {
    if (layer.disposed) return;
    const images = new Set<HTMLImageElement>();
    if (layer.element instanceof HTMLImageElement) images.add(layer.element);
    layer.element.querySelectorAll('img').forEach((image) => images.add(image));

    layer.images.forEach((media, image) => {
      if (!images.has(image) || media.source !== (image.currentSrc || image.src)) {
        media.dispose();
        layer.images.delete(image);
      } else {
        media.updateLayout();
      }
    });

    images.forEach((image) => void addMedia(layer, image));
    invalidate();
  };

  const createLayer = (element: HTMLElement, effects: ResolvedEffect[]) => {
    const layer: EffectLayer = {
      element,
      effects,
      images: new Map(),
      pending: new Set(),
      mutationObserver: new MutationObserver(() => refreshImages(layer)),
      resizeObserver: new ResizeObserver(() => refreshImages(layer)),
      disposed: false,
    };
    layer.mutationObserver.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'src', 'srcset', 'sizes'],
    });
    layer.resizeObserver.observe(element);
    layers.add(layer);
    refreshImages(layer);
    return layer;
  };

  const updateLayer = (layer: EffectLayer, configs: WebGlEffectConfig[]) => {
    const nextEffects = resolveEffects(configs);
    const changed =
      nextEffects.length !== layer.effects.length ||
      nextEffects.some((effect, index) => effect.id !== layer.effects[index]?.id);
    layer.effects = nextEffects;
    if (changed) {
      layer.images.forEach((media) => media.dispose());
      layer.images.clear();
      refreshImages(layer);
      return;
    }

    layer.images.forEach((media) => media.updateEffects(nextEffects));
    invalidate();
  };

  return {
    register(element: HTMLElement, configs: WebGlEffectConfig[]) {
      const layer = createLayer(element, resolveEffects(configs));
      return {
        update: (next: WebGlEffectConfig[]) => updateLayer(layer, next),
        unregister: () => removeLayer(layer),
      };
    },
    resize() {
      layers.forEach((layer) => layer.images.forEach((media) => media.updateLayout()));
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      [...layers].forEach(removeLayer);
    },
  };
}
