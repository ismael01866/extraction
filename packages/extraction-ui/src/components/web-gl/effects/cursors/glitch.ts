import { defineWebGLEffect } from '../define-effect';
import { SHADER_PHASE } from '../shared/glitch-phase';

const DEFAULTS = {
  angle: 0,
  bandSize: 40,
  pause: 0.5,
  radiusPx: 100,
  softness: 1,
  shift: 5,
  speed: 1,
  strength: 8,
} as const;

const SHADER = /* glsl */ `
  ${SHADER_PHASE}

  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float amount = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * presence;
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
  float direction = fract(noise * 19.0) * 2.0 - 1.0;
  float offset = direction * selected * burst * amount * u_strength;

  vec2 displacement = vec2(
    offset * angleCos / max(size.x, 1.0),
    offset * angleSin / max(size.y, 1.0)
  ) * u_uvScale;
  return clamp(uv + displacement, 0.0, 1.0);
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_PHASE}

  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float amount = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;

  if (burst > 0.0 && amount > 0.0 && u_shift != 0.0) {
    float angle = radians(u_angle);
    vec2 split = vec2(
      cos(angle) / max(size.x, 1.0),
      sin(angle) / max(size.y, 1.0)
    ) * u_shift * burst * amount * u_uvScale;
    vec4 originalColor = texture2D(t_map, uv);
    color.r += texture2D(t_map, clamp(uv + split, 0.0, 1.0)).r - originalColor.r;
    color.b += texture2D(t_map, clamp(uv - split, 0.0, 1.0)).b - originalColor.b;
  }
`;

export const glitch = defineWebGLEffect({
  animated: true,
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
