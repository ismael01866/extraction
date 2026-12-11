import type { Renderer, Transform } from 'ogl';

import type { WebGlEffectConfig } from '../web-gl.types';
import { createImageMediaLayer } from './engine.media';
import { createTextMediaLayer } from './engine.text';
import type {
  EffectLayer,
  FramePointer,
  MediaLayer,
  MediaType,
  ResolvedEffect,
  SharedUniforms,
} from './engine.types';
import { resolveEffects } from './engine.utils';

const STATE_ATTRIBUTE = 'data-web-gl-state';
const TARGET_ATTRIBUTE = 'data-web-gl-target';

export function createLayerManager({
  container,
  dpr,
  invalidate,
  renderNow,
  renderer,
  scene,
  setContinuousAnimation,
  setBackgroundAnimation,
  setSampledTrailEnabled,
  setPointerTrailEnabled,
  shared,
}: {
  container: HTMLElement;
  dpr: number;
  invalidate: () => void;
  renderNow: () => void;
  renderer: Renderer;
  scene: Transform;
  setContinuousAnimation: (enabled: boolean) => void;
  setBackgroundAnimation: (enabled: boolean) => void;
  setSampledTrailEnabled: (enabled: boolean) => void;
  setPointerTrailEnabled: (enabled: boolean) => void;
  shared: SharedUniforms;
}) {
  const layers = new Set<EffectLayer>();
  let destroyed = false;

  const syncEffectRequirements = () => {
    let hasContinuousAnimation = false;
    let hasBackgroundAnimation = false;
    let needsPointerTrail = false;
    let needsSampledTrail = false;

    layers.forEach((layer) => {
      layer.effects.forEach((effect) => {
        hasContinuousAnimation ||=
          effect.definition.animated === true && effect.options.speed !== 0;
        hasBackgroundAnimation ||=
          effect.definition.animated === 'always' && effect.options.speed !== 0;
        needsPointerTrail ||= Boolean(effect.definition.usesPointerTrail);
        needsSampledTrail ||= Boolean(effect.definition.usesSampledTrail);
      });
    });

    setContinuousAnimation(hasContinuousAnimation);
    setBackgroundAnimation(hasBackgroundAnimation);
    setSampledTrailEnabled(needsSampledTrail);
    setPointerTrailEnabled(needsPointerTrail);
  };

  const removeLayer = (layer: EffectLayer) => {
    if (layer.disposed) return;

    layer.disposed = true;

    layer.resizeObserver.disconnect();
    layer.mutationObserver.disconnect();
    layer.media?.dispose();
    layer.media = null;

    if (layer.target === 'text') {
      layer.element.removeAttribute(TARGET_ATTRIBUTE);
    }

    layers.delete(layer);
    syncEffectRequirements();
    invalidate();
  };

  const getMediaSource = (target: MediaType, element: HTMLElement) => {
    if (target === 'text') {
      return element.textContent?.trim() ?? '';
    }

    if (!(element instanceof HTMLImageElement)) {
      return '';
    }

    return element.currentSrc || element.src;
  };

  const waitForMediaSource = async (target: MediaType, element: HTMLElement) => {
    if (target === 'text') {
      await document.fonts?.ready;
      return;
    }

    if (!(element instanceof HTMLImageElement)) {
      return;
    }

    await element.decode().catch(() => undefined);
  };

  const isMediaRequestCurrent = (layer: EffectLayer, source: string) => {
    const { element, target } = layer;

    if (!element.isConnected) {
      return false;
    }

    if (destroyed || layer.disposed) {
      return false;
    }

    if (
      target === 'image' &&
      (!(element instanceof HTMLImageElement) || element.naturalWidth === 0)
    ) {
      return false;
    }

    return source === getMediaSource(target, element);
  };

  const createMediaLayer = (layer: EffectLayer, source: string): MediaLayer | null => {
    const { element, target, effects } = layer;

    if (target === 'text') {
      return createTextMediaLayer({
        container,
        dpr,
        effects,
        element,
        renderer,
        scene,
        shared,
        source,
      });
    }

    if (!(element instanceof HTMLImageElement)) {
      return null;
    }

    return createImageMediaLayer({
      container,
      effects,
      image: element,
      renderer,
      scene,
      shared,
      source,
    });
  };

  const addMedia = async (layer: EffectLayer) => {
    if (layer.media || layer.pending) return;

    const { element, target } = layer;

    const source = getMediaSource(target, element);
    if (!source) return;

    layer.pending = true;
    let media: MediaLayer | null = null;

    try {
      await waitForMediaSource(target, element);
      if (!isMediaRequestCurrent(layer, source)) return;

      media = createMediaLayer(layer, source);
      if (!media) return;

      renderNow();
      layer.media = media;
      element.setAttribute(STATE_ATTRIBUTE, 'ready');
    } catch (error) {
      media?.dispose();
      // eslint-disable-next-line no-console
      console.warn(`[WebGl] Could not render this ${target} source; leaving it in the DOM.`, error);
    } finally {
      layer.pending = false;
      if (!destroyed && !layer.disposed && source !== getMediaSource(target, element)) {
        refreshMedia(layer);
      }
    }
  };

  const refreshMedia = (layer: EffectLayer) => {
    if (layer.disposed) return;

    const source = getMediaSource(layer.target, layer.element);

    if (layer.media && layer.media.source !== source) {
      layer.media.dispose();
      layer.media = null;
    }

    layer.media?.updateLayout();

    if (!layer.media && source) {
      void addMedia(layer);
    }

    invalidate();
  };

  const onFontsLoaded = () => {
    layers.forEach((layer) => {
      if (layer.target === 'text') refreshMedia(layer);
    });
  };

  const createLayer = (element: HTMLElement, effects: ResolvedEffect[], target: MediaType) => {
    const layer: EffectLayer = {
      element,
      target,
      effects,
      media: null,
      pending: false,
      mutationObserver: new MutationObserver(() => refreshMedia(layer)),
      resizeObserver: new ResizeObserver(() => refreshMedia(layer)),
      disposed: false,
    };

    if (target === 'text') {
      element.setAttribute(TARGET_ATTRIBUTE, 'text');
    }

    layer.mutationObserver.observe(element, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'src', 'srcset', 'sizes'],
    });

    layer.resizeObserver.observe(element);
    layers.add(layer);
    syncEffectRequirements();

    refreshMedia(layer);

    return layer;
  };

  const updateLayer = (layer: EffectLayer, configs: WebGlEffectConfig[]) => {
    const nextEffects = resolveEffects(configs);
    const effectsChanged =
      nextEffects.length !== layer.effects.length ||
      nextEffects.some((effect, index) => effect.id !== layer.effects[index]?.id);

    layer.effects = nextEffects;
    syncEffectRequirements();

    if (effectsChanged) {
      layer.media?.dispose();
      layer.media = null;
      refreshMedia(layer);

      return;
    }

    layer.media?.updateEffects(nextEffects);
    invalidate();
  };

  document.fonts?.addEventListener('loadingdone', onFontsLoaded);

  return {
    register(element: HTMLElement, configs: WebGlEffectConfig[], target: MediaType) {
      const layer = createLayer(element, resolveEffects(configs), target);
      return {
        update: (next: WebGlEffectConfig[]) => updateLayer(layer, next),
        unregister: () => removeLayer(layer),
      };
    },
    updateFrame(deltaTime: number, pointer: FramePointer) {
      let isAnimating = false;
      layers.forEach((layer) => {
        isAnimating = (layer.media?.updateFrame(deltaTime, pointer) ?? false) || isAnimating;
      });
      return isAnimating;
    },
    resize() {
      layers.forEach((layer) => layer.media?.updateLayout());
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      document.fonts?.removeEventListener('loadingdone', onFontsLoaded);
      [...layers].forEach(removeLayer);
    },
  };
}
