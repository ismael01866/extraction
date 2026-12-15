import { defineWebGLEffect } from './define-effect';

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
    float angle = radians(halftoneAngle);
    float angleCos = cos(angle);
    float angleSin = sin(angle);
    vec2 pixelPosition = (v_uv - 0.5) * size;
    vec2 rotatedPosition = vec2(
      pixelPosition.x * angleCos - pixelPosition.y * angleSin,
      pixelPosition.x * angleSin + pixelPosition.y * angleCos
    );
    vec2 cell = (rotatedPosition + 0.5 * size) / cellSize;
    vec2 cellOffset = fract(cell) - 0.5;
    vec2 pixelOffset = vec2(
      cellOffset.x * angleCos + cellOffset.y * angleSin,
      -cellOffset.x * angleSin + cellOffset.y * angleCos
    ) * cellSize;
    vec2 cellCenterUv = clamp(uv - pixelOffset / size * u_uvScale, 0.0, 1.0);
    vec3 cellColor = texture2D(t_map, cellCenterUv).rgb;
    float luminance = dot(cellColor, vec3(0.2126, 0.7152, 0.0722));
    luminance = clamp((luminance - 0.5) * halftoneContrast + 0.5, 0.0, 1.0);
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
  float halftoneAngle = 0.0;
  float halftoneContrast = 1.0;
  ${HALFTONE_COLOR}
`;

export const cursorHalftone = defineWebGLEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
