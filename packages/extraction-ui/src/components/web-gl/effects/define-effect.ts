type WebGlEffectDefinition<D extends Record<string, number> = Record<string, number>> = {
  defaults: D;
  glsl: string;
  color?: string;
  animated?: boolean;
  usesPointerTrail?: boolean;
  usesSampledTrail?: boolean;
};

export function defineWebGlEffect<const D extends Record<string, number>>(
  definition: WebGlEffectDefinition<D>,
) {
  return definition;
}
