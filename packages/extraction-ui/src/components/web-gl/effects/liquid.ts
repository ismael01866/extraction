import { POINTER_TRAIL_LIFETIME, POINTER_TRAIL_POINT_COUNT } from '../engine/engine.constants';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  frequency: 0.05,
  radius: 200,
  speed: 1,
  strength: 10,
} as const;

const TRAIL_LIFETIME = POINTER_TRAIL_LIFETIME.toFixed(2);

const SHADER_CONSTANTS = /* glsl */ `
  float radius = max(u_radius, 1.0);
  float frequency = max(u_frequency, 0.001);
  float expansionSpeed = max(u_speed, 0.0) * radius * 1.5;
`;

const SHADER_POINTER = /* glsl */ `
  vec2 pointerDelta = (uv - pointer) * size;
  float distanceToPointer = length(pointerDelta);

  vec2 pointerDirection = pointerDelta / max(distanceToPointer, 0.001);
  vec2 pointerTangent = vec2(-pointerDirection.y, pointerDirection.x);

  float pointerFalloff = exp(-pow(distanceToPointer / radius, 2.0) * 2.5) * presence;
  float pointerWave = sin(distanceToPointer * frequency - time * u_speed);

  vec2 displacement = (
    pointerDirection * u_strength +
    pointerTangent * u_strength * pointerWave * 0.45
  ) * pointerFalloff / max(size, vec2(1.0));
`;

const SHADER_TRAIL = /* glsl */ `
  for (int i = 0; i < ${POINTER_TRAIL_POINT_COUNT}; i++) {
    vec4 point = u_pointerTrail[i];
    if (point.w <= 0.0 || point.z > ${TRAIL_LIFETIME}) continue;

    vec2 trailPointer = (point.xy - u_origin) / size + 0.5;
    vec2 trailDelta = (uv - trailPointer) * size;
    float trailDistance = length(trailDelta);
    vec2 trailDirection = trailDelta / max(trailDistance, 0.001);
    vec2 trailTangent = vec2(-trailDirection.y, trailDirection.x);

    float waveRadius = min(point.z * expansionSpeed, radius);
    float waveOffset = trailDistance - waveRadius;
    float ringWidth = max(radius * 0.08, 2.0);
    float ring = exp(-pow(waveOffset / ringWidth, 2.0) * 1.5);
    float trailFade = exp(-point.z * 5.0) * point.w;
    float wave = waveOffset * frequency;
    float trailStrength = u_strength * ring * trailFade / float(${POINTER_TRAIL_POINT_COUNT});

    displacement += (
      trailDirection * sin(wave) +
      trailTangent * cos(wave) * 0.45
    ) * trailStrength / max(size, vec2(1.0));
  }
`;

const SHADER = /* glsl */ `
  ${SHADER_CONSTANTS}
  ${SHADER_POINTER}
  ${SHADER_TRAIL}

  return clamp(uv + displacement, 0.0, 1.0);
`;

export const liquid = defineWebGlEffect({
  animated: true,
  usesPointerTrail: true,
  glsl: SHADER,
  defaults: DEFAULTS,
});
