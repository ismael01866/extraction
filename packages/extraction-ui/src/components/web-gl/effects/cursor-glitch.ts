import { SHADER_PHASE } from './bg-glitch';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  band: 20,
  pause: 0.5,
  radius: 100,
  softness: 1,
  speed: 1,
  strength: 8,
} as const;

const SHADER = /* glsl */ `
  ${SHADER_PHASE}

  float radius = max(u_radius, 1.0);
  float softness = max(u_softness, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float amount = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * presence;
  float frame = floor(phase * 12.0);
  float diagonalPosition = v_uv.y * size.y - v_uv.x * size.x * 0.6;
  float band = floor(diagonalPosition / max(u_band, 1.0));
  float noise = fract(sin(dot(vec2(band, frame), vec2(12.9898, 78.233))) * 43758.5453);
  float selected = step(0.65, noise);
  float direction = fract(noise * 19.0) * 2.0 - 1.0;
  float offset = direction * selected * burst * amount * u_strength;

  return clamp(uv + vec2(offset / max(size.x, 1.0) * u_uvScale.x, 0.0), 0.0, 1.0);
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_PHASE}

  float radius = max(u_radius, 1.0);
  float softness = max(u_softness, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float amount = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;

  if (burst > 0.0 && amount > 0.0 && u_strength != 0.0) {
    vec2 split = vec2(u_strength * burst * amount / max(size.x, 1.0), 0.0) * u_uvScale;
    vec4 originalColor = texture2D(t_map, uv);
    color.r += texture2D(t_map, clamp(uv + split, 0.0, 1.0)).r - originalColor.r;
    color.b += texture2D(t_map, clamp(uv - split, 0.0, 1.0)).b - originalColor.b;
  }
`;

export const cursorGlitch = defineWebGlEffect({
  animated: true,
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
