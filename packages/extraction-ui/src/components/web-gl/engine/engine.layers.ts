import type { Renderer, Transform } from 'ogl';

import type { WebGLEffectConfig } from '../web-gl.types';
import { WEB_GL_STATE_ATTRIBUTE } from './engine.constants';
import { createImageMediaLayer, createProceduralMediaLayer } from './engine.media';
import { createTextMediaLayer } from './engine.text';
import type {
  FramePointer,
  LayerType,
  MediaLayer,
  MediaType,
  ResolvedEffect,
  SharedUniforms,
} from './engine.types';
import { resolveEffects } from './engine.utils';

type EffectLayer = {
  configuredEffects: ResolvedEffect[];
  disposed: boolean;
  effects: ResolvedEffect[];
  element: HTMLElement;
  media: MediaLayer | null;
  mutationObserver: MutationObserver;
  pending: boolean;
  resizeObserver: ResizeObserver;
  target: LayerType;
};

const TARGET_ATTRIBUTE = 'data-web-gl-target';

function compareDocumentOrder(left: HTMLElement, right: HTMLElement) {
  const position = left.compareDocumentPosition(right);
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

function getImageElement(element: HTMLElement): HTMLImageElement | null {
  if (element instanceof HTMLImageElement) return element;
  return element.querySelector('img');
}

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

  const getOrderedLayers = () =>
    [...layers].sort((left, right) => compareDocumentOrder(left.element, right.element));

  const syncSceneOrder = () => {
    const meshOrder = new Map<Transform, number>();
    getOrderedLayers().forEach((layer, index) => {
      if (layer.media) meshOrder.set(layer.media.mesh, index);
    });

    scene.children.sort((left, right) => {
      const leftOrder = meshOrder.get(left) ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = meshOrder.get(right) ?? Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder;
    });
  };

  const syncEffectRequirements = () => {
    let hasContinuousAnimation = false;
    let hasBackgroundAnimation = false;
    let needsPointerTrail = false;
    let needsSampledTrail = false;

    layers.forEach((layer) => {
      layer.configuredEffects.forEach((effect) => {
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

  const syncLayerEffects = () => {
    const orderedLayers = getOrderedLayers();

    orderedLayers.forEach((layer, index) => {
      if (layer.target === 'effect') return;

      const nextEffects = orderedLayers.slice(index).flatMap((stage) => stage.configuredEffects);
      const effectsChanged =
        nextEffects.length !== layer.effects.length ||
        nextEffects.some((effect, effectIndex) => effect.id !== layer.effects[effectIndex]?.id);

      layer.effects = nextEffects;
      if (!effectsChanged) {
        layer.media?.updateEffects(nextEffects);
        return;
      }

      layer.media?.dispose();
      layer.media = null;
      refreshMedia(layer);
    });
  };

  const removeLayer = (layer: EffectLayer) => {
    if (layer.disposed) return;

    layer.disposed = true;

    layer.resizeObserver.disconnect();
    layer.mutationObserver.disconnect();
    layer.media?.dispose();
    layer.media = null;

    if (layer.target !== 'image') {
      layer.element.removeAttribute(TARGET_ATTRIBUTE);
    }

    layers.delete(layer);
    if (!destroyed) {
      syncEffectRequirements();
      syncLayerEffects();
    }
    invalidate();
  };

  const getMediaSource = (target: LayerType, element: HTMLElement) => {
    if (target === 'effect') return '';
    if (target === 'container') return 'procedural';

    if (target === 'text') {
      return element.textContent?.trim() ?? '';
    }

    const image = getImageElement(element);
    return image ? image.currentSrc || image.src : '';
  };

  const waitForMediaSource = async (target: MediaType, element: HTMLElement) => {
    if (target === 'container') return;

    if (target === 'text') {
      await document.fonts?.ready;
      return;
    }

    const image = getImageElement(element);
    if (image) await image.decode().catch(() => undefined);
  };

  const isMediaRequestCurrent = (layer: EffectLayer, source: string) => {
    const { element, target } = layer;

    if (!element.isConnected) {
      return false;
    }

    if (destroyed || layer.disposed) {
      return false;
    }

    if (target === 'image') {
      const image = getImageElement(element);
      if (!image || image.naturalWidth === 0) return false;
    }

    return source === getMediaSource(target, element);
  };

  const createMediaLayer = (layer: EffectLayer, source: string): MediaLayer | null => {
    const { element, target, effects } = layer;

    if (target === 'effect') return null;

    if (target === 'container') {
      return createProceduralMediaLayer({
        effects,
        element,
        renderer,
        scene,
        shared,
        source,
      });
    }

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

    const image = getImageElement(element);
    if (!image) {
      return null;
    }

    return createImageMediaLayer({
      container,
      effects,
      image,
      renderer,
      scene,
      shared,
      source,
    });
  };

  const addMedia = async (layer: EffectLayer) => {
    if (layer.media || layer.pending) return;

    const { element, target } = layer;

    if (target === 'effect') return;

    const source = getMediaSource(target, element);
    if (!source) return;

    layer.pending = true;
    let media: MediaLayer | null = null;

    try {
      await waitForMediaSource(target, element);
      if (!isMediaRequestCurrent(layer, source)) return;

      media = createMediaLayer(layer, source);
      if (!media) return;

      layer.media = media;
      syncSceneOrder();
      renderNow();
      const stateElement = target === 'image' ? getImageElement(element) : element;
      stateElement?.setAttribute(WEB_GL_STATE_ATTRIBUTE, 'ready');
    } catch (error) {
      media?.dispose();
      // eslint-disable-next-line no-console
      console.warn(`[WebGL] Could not render this ${target} source; leaving it in the DOM.`, error);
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

  const createLayer = (element: HTMLElement, configs: WebGLEffectConfig[], target: LayerType) => {
    const configuredEffects = resolveEffects(configs);
    const layer: EffectLayer = {
      element,
      target,
      configuredEffects,
      effects: configuredEffects,
      media: null,
      pending: false,
      mutationObserver: new MutationObserver(() => refreshMedia(layer)),
      resizeObserver: new ResizeObserver(() => refreshMedia(layer)),
      disposed: false,
    };

    if (target !== 'image') {
      element.setAttribute(TARGET_ATTRIBUTE, target);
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
    syncLayerEffects();

    if (target !== 'effect') refreshMedia(layer);

    return layer;
  };

  const updateLayer = (layer: EffectLayer, configs: WebGLEffectConfig[]) => {
    layer.configuredEffects = resolveEffects(configs);
    syncEffectRequirements();
    syncLayerEffects();
    invalidate();
  };

  document.fonts?.addEventListener('loadingdone', onFontsLoaded);

  return {
    register(element: HTMLElement, configs: WebGLEffectConfig[], target: LayerType) {
      const layer = createLayer(element, configs, target);
      return {
        update: (next: WebGLEffectConfig[]) => updateLayer(layer, next),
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
