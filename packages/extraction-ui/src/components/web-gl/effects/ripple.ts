import { POINTER_TRAIL_LIFETIME, POINTER_TRAIL_POINT_COUNT } from '../engine/engine.constants';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  radius: 200,
  softness: 10,
  intensity: 12,
  expandRate: 3,
  decayRate: 1,
} as const;

const SHADER_CONSTANTS = /* glsl */ `
  float radius = max(u_radius, 1.0);
  float softness = max(u_softness, 0.05);
`;

const SHADER_TRAIL = /* glsl */ `
  vec2 trailOffset = vec2(0.0);

  for (int pointIndex = 0; pointIndex < ${POINTER_TRAIL_POINT_COUNT}; pointIndex++) {
    vec4 trailPoint = u_pointerTrail[pointIndex];

    float age = trailPoint.z;
    float ageFade = pow(
      max(1.0 - age / ${POINTER_TRAIL_LIFETIME}, 0.0),
      u_decayRate
    );

    float splatRadius = radius * (0.35 + age * u_expandRate);
    vec2 trailPointer = (trailPoint.xy - u_origin) / u_size + 0.5;
    vec2 delta = (v_uv - trailPointer) * size;

    float distanceSquared = dot(delta, delta);
    float normalizedDistance = sqrt(distanceSquared) / max(splatRadius, 1.0);

    float ringWidth = clamp(
      softness / max(splatRadius, 1.0),
      0.08,
      0.9
    );

    float ring = max(
      1.0 - abs(normalizedDistance - 0.7) / ringWidth,
      0.0
    );

    float brush = ring * ring * ageFade * trailPoint.w;

    vec2 direction = delta * inversesqrt(max(distanceSquared, 0.0001));
    float displacement = u_intensity * brush;

    trailOffset +=
      direction * displacement / max(size, vec2(1.0)) * u_uvScale;
  }
`;

const SHADER = /* glsl */ `
  ${SHADER_CONSTANTS}
  ${SHADER_TRAIL}

  return clamp(uv + trailOffset, 0.0, 1.0);
`;

export const ripple = defineWebGlEffect({
  usesPointerTrail: true,
  defaults: DEFAULTS,
  glsl: SHADER,
});
