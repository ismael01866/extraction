import type { effects } from '../effects';

// ─── Media ──────────────────────────────────────────────

export type MediaType = 'image' | 'text';

// ─── Effects ────────────────────────────────────────────

export type EffectDefinition = {
  defaults: Record<string, number>;
  glsl: string;
  color?: string;
  animated?: boolean | 'always';
  usesPointerTrail?: boolean;
  usesSampledTrail?: boolean;
};

export type ResolvedEffect = {
  id: keyof typeof effects;
  definition: EffectDefinition;
  options: Record<string, number>;
};

export type ComposedProgram = {
  vertex: string;
  fragment: string;
  uniforms: Record<string, { value: number }>;
};

export type FramePointer = {
  x: number;
  y: number;
  active: boolean;
};

// ─── Uniforms ───────────────────────────────────────────

export type SharedUniforms = {
  u_time: { value: number };
  u_mouse: { value: number[] };
  u_cursor: { value: number[] };
  u_presence: { value: number };
  u_pointerTrail: { value: number[] };
  u_sampledTrail: { value: number[] };
};

// ─── Layout ─────────────────────────────────────────────

export type MediaLayout = {
  width: number;
  height: number;
  positionX: number;
  positionY: number;
  uvScaleX: number;
  uvScaleY: number;
  opacity: number;
  radius: number;
};

// ─── Layers ─────────────────────────────────────────────

export type MediaLayer = {
  source: string;
  updateLayout(): void;
  updateEffects(effects: ResolvedEffect[]): void;
  updateFrame(deltaTime: number, pointer: FramePointer): boolean;
  dispose(): void;
};

export type EffectLayer = {
  element: HTMLElement;
  target: MediaType;
  effects: ResolvedEffect[];
  media: MediaLayer | null;
  pending: boolean;
  mutationObserver: MutationObserver;
  resizeObserver: ResizeObserver;
  disposed: boolean;
};
