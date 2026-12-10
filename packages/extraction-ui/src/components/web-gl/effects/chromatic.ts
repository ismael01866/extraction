import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  radius: 200,
  softness: 1.5,
  aberration: 0.1,
} as const;

const SHADER_COLOR = /* glsl */ `
  vec2 radialOffset = v_uv - pointer;
  float distanceToPointer = length(radialOffset * size);

  float radius = max(u_radius, 1.0);
  float softness = max(u_softness, 0.05);
  float normalizedDistance = distanceToPointer / radius;

  float falloff = exp(
    -2.0 * normalizedDistance * normalizedDistance /
    (softness * softness)
  ) * u_presence;

  vec2 chromaticOffset = radialOffset * u_uvScale * u_aberration * falloff;

  vec2 redUv = clamp(uv + chromaticOffset, 0.0, 1.0);
  vec2 blueUv = clamp(uv - chromaticOffset, 0.0, 1.0);

  color.rgb = vec3(
    texture2D(t_map, redUv).r,
    color.g,
    texture2D(t_map, blueUv).b
  );
`;

export const chromatic = defineWebGlEffect({
  defaults: DEFAULTS,
  glsl: /* glsl */ `
    return uv;
  `,
  color: SHADER_COLOR,
});
