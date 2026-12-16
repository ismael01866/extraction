import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  angle: 0,
  waveFrequency: 2,
  speed: 1,
  strength: 0.2,
  waveform: 0,
} as const;

const SHADER = /* glsl */ `
  const float TWO_PI = 6.28318530718;

  float angle = radians(u_angle);
  vec2 direction = vec2(cos(angle), sin(angle));
  vec2 displacementDirection = vec2(-direction.y, direction.x);

  vec2 position = (v_uv - 0.5) * size;
  float extent = 0.5 * (
    abs(direction.x) * size.x +
    abs(direction.y) * size.y
  );

  float wavePosition = dot(position, direction) / max(2.0 * extent, 1.0);
  float wavePhase = wavePosition * TWO_PI * u_waveFrequency - time * u_speed;
  float normalizedPhase = fract(wavePhase / TWO_PI);
  float wave = sin(wavePhase);

  if (u_waveform >= 0.5 && u_waveform < 1.5) {
    wave = 1.0 - 4.0 * abs(normalizedPhase - 0.5);
  } else if (u_waveform >= 1.5 && u_waveform < 2.5) {
    wave = step(0.5, normalizedPhase) * 2.0 - 1.0;
  } else if (u_waveform >= 2.5 && u_waveform < 3.5) {
    wave = normalizedPhase * 2.0 - 1.0;
  } else if (u_waveform >= 3.5) {
    wave = 2.0 * abs(sin(wavePhase)) - 1.0;
  }

  float amplitude = clamp(u_strength, 0.0, 1.0) * min(size.x, size.y) * 0.1;
  vec2 displacement =
    displacementDirection *
    wave *
    amplitude /
    max(size, vec2(1.0)) *
    u_uvScale;

  return clamp(uv + displacement, 0.0, 1.0);
`;

export const wave = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  defaults: DEFAULTS,
  stringOptions: {
    waveform: {
      values: ['sine', 'triangle', 'square', 'sawtooth', 'bounce'],
    },
  },
});
