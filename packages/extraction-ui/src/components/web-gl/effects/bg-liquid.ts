import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  speed: 1,
  strength: 8,
} as const;

const SHADER = /* glsl */ `
  const float TWO_PI = 6.28318530718;

  vec2 coordinates = v_uv * TWO_PI;
  float phaseShift = time * u_speed;

  float horizontalWave = sin(
    coordinates.y + phaseShift +
    sin(coordinates.x - phaseShift)
  );

  float verticalWave = cos(
    coordinates.x - phaseShift +
    sin(coordinates.y + phaseShift)
  );

  vec2 flowDirection = vec2(horizontalWave, verticalWave);
  float angle = radians(u_angle);
  flowDirection = vec2(
    flowDirection.x * cos(angle) - flowDirection.y * sin(angle),
    flowDirection.x * sin(angle) + flowDirection.y * cos(angle)
  );

  vec2 displacement =
    flowDirection *
    (u_strength / sqrt(2.0)) *
    u_uvScale /
    max(size, vec2(1.0));

  return clamp(uv + displacement, 0.0, 1.0);
`;

export const bgLiquid = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  defaults: DEFAULTS,
});
