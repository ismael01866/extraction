type WebGlEffectDefinition<D extends Record<string, number> = Record<string, number>> = {
  defaults: D;
  glsl: string;
};

export function defineWebGlEffect<const D extends Record<string, number>>(
  definition: WebGlEffectDefinition<D>,
) {
  return definition;
}
