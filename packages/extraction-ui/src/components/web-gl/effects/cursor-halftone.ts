import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  pixel: 4,
  radius: 100,
  softness: 1,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

export const HALFTONE_COLOR = /* glsl */ `
  if (amount > 0.001) {
    float cellSize = max(u_pixel, 1.0);
    vec2 cell = v_uv * size / cellSize;
    vec2 cellOffset = fract(cell) - 0.5;
    vec2 cellCenterUv = clamp(uv - cellOffset * cellSize / size * u_uvScale, 0.0, 1.0);
    vec3 cellColor = texture2D(t_map, cellCenterUv).rgb;
    float luminance = dot(cellColor, vec3(0.2126, 0.7152, 0.0722));
    float dotRadius = sqrt(1.0 - clamp(luminance, 0.0, 1.0)) * 0.70710678;
    float dotDistance = length(cellOffset);
    float antialias = 0.5 / cellSize;
    float dotCoverage = 1.0 - smoothstep(dotRadius - antialias, dotRadius + antialias, dotDistance);
    color.rgb = mix(color.rgb, vec3(1.0 - dotCoverage), amount);
  }
`;

const SHADER_COLOR = /* glsl */ `
  float radius = max(u_radius, 1.0);
  float softness = max(u_softness * 1.5, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float falloff = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;
  float amount = falloff * clamp(u_strength, 0.0, 1.0);
  ${HALFTONE_COLOR}
`;

export const cursorHalftone = defineWebGlEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
