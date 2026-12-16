import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  radiusPx: 100,
  softness: 1,
  strength: 4,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  vec2 radialOffset = v_uv - pointer;
  vec2 radialVector = radialOffset * size;
  float distanceToPointer = length(radialVector);

  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness * 1.5, 0.05);

  float normalizedDistance = distanceToPointer / radius;
  float falloff = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;

  vec2 radialDirection = radialVector / max(distanceToPointer, 0.001);
  vec2 chromaticOffset =
    radialDirection *
    (u_strength * falloff) /
    max(size, vec2(1.0)) *
    u_uvScale;

  vec4 originalColor = texture2D(t_map, uv);
  color.r += texture2D(t_map, clamp(uv + chromaticOffset, 0.0, 1.0)).r - originalColor.r;
  color.b += texture2D(t_map, clamp(uv - chromaticOffset, 0.0, 1.0)).b - originalColor.b;
`;

export const chromatic = defineWebGLEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
