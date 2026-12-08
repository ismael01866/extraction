import type { ElementType } from 'react';

import type { Renderer } from 'ogl';

import type { ElementProps } from '../element/element.types';
import type { SceneRenderer, SceneTransform } from './engine';

export type GlowEffectConfig = {
  type: 'glow';
};

export type RepelEffectConfig = {
  type: 'repel';
  strength: number;
};

export type DistortionEffectConfig = {
  type: 'distortion';
  intensity: number;
};

export type SceneEffectConfig = GlowEffectConfig | RepelEffectConfig | DistortionEffectConfig;

export type SceneRootProps<T extends ElementType = 'div'> = ElementProps<T>;

export type SceneEffectProps<T extends ElementType = 'div'> = ElementProps<T> & {
  effect: SceneEffectConfig[];
};

export type SceneContextValue = {
  renderer: SceneRenderer | null;
};

export type SceneEffectContext = {
  element: HTMLElement;
  renderer: Renderer;
  transform: SceneTransform;
};

export type SceneEffectLifecycle = {
  update?: (time: number) => void;
  destroy?: () => void;
};

export type SceneEffectDefinition<T extends SceneEffectConfig = SceneEffectConfig> = {
  init: (context: SceneEffectContext, config: T) => SceneEffectLifecycle;
};

export type SceneEffectRegistry = {
  [T in SceneEffectConfig as T['type']]: SceneEffectDefinition<T>;
};

export type SceneTransformValue = {
  translateX?: number;
  translateY?: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  skewX?: number;
  skewY?: number;
};
