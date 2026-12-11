import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  radius: 100,
  softness: 1,
  strength: 0.1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  vec2 radialOffset = v_uv - pointer;
  float distanceToPointer = length(radialOffset * size);

  float radius = max(u_radius, 1.0);
  float softness = max(u_softness * 1.5, 0.05);

  float normalizedDistance = distanceToPointer / radius;
  float falloff = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;

  vec2 chromaticOffset = radialOffset * u_uvScale * u_strength * falloff;

  vec4 originalColor = texture2D(t_map, uv);
  color.r += texture2D(t_map, clamp(uv + chromaticOffset, 0.0, 1.0)).r - originalColor.r;
  color.b += texture2D(t_map, clamp(uv - chromaticOffset, 0.0, 1.0)).b - originalColor.b;
`;

export const cursorChromatic = defineWebGlEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
