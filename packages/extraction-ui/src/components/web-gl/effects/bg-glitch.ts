import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  band: 20,
  pause: 0.5,
  speed: 1,
  strength: 8,
} as const;

export const SHADER_PHASE = /* glsl */ `
  const float BURST_DURATION = 1.8;
  float pause = clamp(u_pause, 0.0, 0.95);
  float period = BURST_DURATION / (1.0 - pause);
  float phase = u_speed == 0.0 ? 1.0 : mod(u_time * u_speed, period);
  float burst = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(1.0, 1.8, phase));
`;

const SHADER = /* glsl */ `
  ${SHADER_PHASE}

  float frame = floor(phase * 12.0);
  float angle = radians(u_angle);
  float angleCos = cos(angle);
  float angleSin = sin(angle);
  vec2 position = v_uv * size;
  vec2 rotatedPosition = vec2(
    position.x * angleCos - position.y * angleSin,
    position.x * angleSin + position.y * angleCos
  );
  float diagonalPosition = rotatedPosition.y - rotatedPosition.x * 0.6;
  float band = floor(diagonalPosition / max(u_band, 1.0));
  float noise = fract(sin(dot(vec2(band, frame), vec2(12.9898, 78.233))) * 43758.5453);
  float selected = step(0.65, noise);
  float direction = fract(noise * 19.0) * 2.0 - 1.0;
  float offset = direction * selected * burst * u_strength;

  vec2 displacement = vec2(
    offset * angleCos / max(size.x, 1.0),
    offset * angleSin / max(size.y, 1.0)
  ) * u_uvScale;
  return clamp(uv + displacement, 0.0, 1.0);
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_PHASE}

  if (burst > 0.0 && u_strength != 0.0) {
    float angle = radians(u_angle);
    vec2 split = vec2(
      cos(angle) / max(size.x, 1.0),
      sin(angle) / max(size.y, 1.0)
    ) * u_strength * burst * u_uvScale;
    vec4 originalColor = texture2D(t_map, uv);
    float firstDifference =
      texture2D(t_map, clamp(uv + split, 0.0, 1.0)).r - originalColor.r;
    float secondDifference =
      texture2D(t_map, clamp(uv - split, 0.0, 1.0)).b - originalColor.b;
    color.r += firstDifference;
    color.b += secondDifference;
  }
`;

export const bgGlitch = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
