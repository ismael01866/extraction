export type WebGlStringOptionSchema = 'hex' | 'palette';

type WebGlEffectDefinition = {
  animated?: boolean | 'always';
  color?: string;
  defaults: Record<string, number>;
  glsl: string;
  helpers?: (index: number, defaults: Record<string, number>) => string;
  stringOptions?: Record<string, WebGlStringOptionSchema>;
  usesPointerTrail?: boolean;
  usesSampledTrail?: boolean;
};

export function defineWebGlEffect<const T extends WebGlEffectDefinition>(definition: T): T {
  return definition;
}
