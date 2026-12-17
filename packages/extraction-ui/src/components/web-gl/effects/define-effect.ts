export type WebGLStringOptionSchema = 'hex' | 'palette' | { values: readonly string[] };

type WebGLEffectDefinition = {
  animated?: boolean | 'always';
  color?: string;
  defaults: Record<string, number>;
  glsl: string;
  helpers?: (index: number, defaults: Record<string, number>) => string;
  stringOptions?: Record<string, WebGLStringOptionSchema>;
  usesFlowField?: boolean;
  usesShatterField?: boolean;
  usesPointerTrail?: boolean;
  usesSampledTrail?: boolean;
};

export function defineWebGLEffect<const T extends WebGLEffectDefinition>(definition: T): T {
  return definition;
}
