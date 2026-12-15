import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  frequency: 4,
  speed: 1,
  strength: 8,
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
  float wavePhase = wavePosition * TWO_PI * u_frequency - time * u_speed;
  float wave = sin(wavePhase);

  vec2 displacement =
    displacementDirection *
    wave *
    u_strength /
    max(size, vec2(1.0)) *
    u_uvScale;

  return clamp(uv + displacement, 0.0, 1.0);
`;

export const bgWave = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  defaults: DEFAULTS,
});
