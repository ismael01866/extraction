import type { Transform } from 'ogl';

import type { effects } from '../../effects';

export type MediaType = 'container' | 'image' | 'text';
export type LayerType = MediaType | 'effect';

export type ResolvedEffect = {
  id: keyof typeof effects;
  options: Record<string, number>;
  definition: {
    animated?: boolean | 'always';
    color?: string;
    defaults: Record<string, number>;
    glsl: string;
    helpers?: (index: number, defaults: Record<string, number>) => string;
    usesFlowField?: boolean;
    usesShatterField?: boolean;
    usesPointerTrail?: boolean;
    usesSampledTrail?: boolean;
  };
};

export type FramePointer = {
  x: number;
  y: number;
  active: boolean;
};

export type SharedUniforms = {
  u_cursor: {
    value: number[];
  };
  u_mouse: {
    value: number[];
  };
  u_pointerTrail: {
    value: number[];
  };
  u_presence: {
    value: number;
  };
  u_sampledTrail: {
    value: number[];
  };
  u_time: {
    value: number;
  };
};

export type MediaLayout = {
  height: number;
  opacity: number;
  positionX: number;
  positionY: number;
  radius: number;
  uvScaleX: number;
  uvScaleY: number;
  width: number;
};

export type MediaLayer = {
  mesh: Transform;
  source: string;
  updateLayout(): void;
  updateEffects(effects: ResolvedEffect[]): void;
  updateFrame(deltaTime: number, pointer: FramePointer): boolean;
  dispose(): void;
};
