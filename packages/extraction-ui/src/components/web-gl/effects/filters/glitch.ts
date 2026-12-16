import { defineWebGLEffect } from '../define-effect';
import { SHADER_PHASE } from '../shared/glitch-phase';

const DEFAULTS = {
  angle: 0,
  bandSize: 40,
  mirrorChance: 0.05,
  pause: 0.5,
  shift: 5,
  speed: 1,
  strength: 8,
} as const;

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
  float band = floor(rotatedPosition.y / max(u_bandSize, 1.0));
  float noise = fract(sin(dot(vec2(band, frame), vec2(12.9898, 78.233))) * 43758.5453);
  float selected = step(0.65, noise);
  float randomValue = fract(noise * 19.0);
  float direction = randomValue * 2.0 - 1.0;
  float offset = direction * selected * burst * u_strength;
  float mirror = selected * step(1.0 - clamp(u_mirrorChance, 0.0, 1.0), randomValue) * burst;

  vec2 displacement = vec2(
    offset * angleCos / max(size.x, 1.0),
    offset * angleSin / max(size.y, 1.0)
  ) * u_uvScale;
  vec2 mirroredUv = vec2(mix(uv.x, 1.0 - uv.x, mirror), uv.y);
  return clamp(mirroredUv + displacement, 0.0, 1.0);
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_PHASE}

  if (burst > 0.0 && u_shift != 0.0) {
    float angle = radians(u_angle);
    vec2 split = vec2(
      cos(angle) / max(size.x, 1.0),
      sin(angle) / max(size.y, 1.0)
    ) * u_shift * burst * u_uvScale;
    vec4 originalColor = texture2D(t_map, uv);
    float firstDifference =
      texture2D(t_map, clamp(uv + split, 0.0, 1.0)).r - originalColor.r;
    float secondDifference =
      texture2D(t_map, clamp(uv - split, 0.0, 1.0)).b - originalColor.b;
    color.r += firstDifference;
    color.b += secondDifference;
  }
`;

export const glitch = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
