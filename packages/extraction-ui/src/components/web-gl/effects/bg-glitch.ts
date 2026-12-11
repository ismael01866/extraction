import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  band: 20,
  pause: 0.5,
  speed: 1,
  strength: 8,
} as const;

export const SHADER_PHASE = /* glsl */ `
  const float BURST_DURATION = 1.8;
  float pause = clamp(u_pause, 0.0, 0.95);
  float period = BURST_DURATION / (1.0 - pause);
  const float TWO_PI = 6.28318530718;
  float phase = u_speed == 0.0 ? 1.0 : mod(u_time * u_speed, period);
  float burst = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(1.0, 1.8, phase));
`;

const SHADER = /* glsl */ `
  ${SHADER_PHASE}

  float frame = floor(phase * 12.0);
  float diagonalPosition = v_uv.y * size.y - v_uv.x * size.x * 0.6;
  float band = floor(diagonalPosition / max(u_band, 1.0));
  float noise = fract(sin(dot(vec2(band, frame), vec2(12.9898, 78.233))) * 43758.5453);
  float selected = step(0.65, noise);
  float direction = fract(noise * 19.0) * 2.0 - 1.0;
  float offset = direction * selected * burst * u_strength;

  return clamp(uv + vec2(offset / max(size.x, 1.0) * u_uvScale.x, 0.0), 0.0, 1.0);
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_PHASE}

  if (burst > 0.0 && u_strength != 0.0) {
    vec2 split = vec2(u_strength * burst / max(size.x, 1.0), 0.0) * u_uvScale;
    vec4 originalColor = texture2D(t_map, uv);
    color.r += texture2D(t_map, clamp(uv + split, 0.0, 1.0)).r - originalColor.r;
    color.b += texture2D(t_map, clamp(uv - split, 0.0, 1.0)).b - originalColor.b;
  }
`;

export const bgGlitch = defineWebGlEffect({
  animated: 'always',
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
