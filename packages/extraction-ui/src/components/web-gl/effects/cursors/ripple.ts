import { POINTER_TRAIL_POINT_COUNT } from '../../engine/shared/constants';
import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  decay: 1,
  edges: 0,
  radiusPx: 100,
  softness: 1,
  strength: 1,
  thickness: 20,
  trailExpansion: 3,
} as const;

const SHADER_CONSTANTS = /* glsl */ `
  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness, 0.05);
  float decayExponent = log2(clamp(u_decay, 0.0001, 1.0)) * 60.0;
`;

const SHADER_COORDINATES = /* glsl */ `
  vec2 trailOffset = vec2(0.0);

  for (int i = 0; i < ${POINTER_TRAIL_POINT_COUNT}; i++) {
    vec4 point = u_pointerTrail[i];

    vec2 pointer = (point.xy - u_origin) / u_size + 0.5;
    vec2 delta = (v_uv - pointer) * size;

    float distanceSquared = dot(delta, delta);
    float distanceToPointer = sqrt(distanceSquared);
`;

const SHADER_DISPLACEMENT = /* glsl */ `
    float splatRadius = max(radius * (0.35 + point.z * u_trailExpansion), 1.0);
    float distance = distanceToPointer / splatRadius;
    float ringWidth = clamp((u_thickness * 0.5) / splatRadius, 0.08, 0.9);

    float ringProfile = max(1.0 - abs(distance - 0.7) / ringWidth, 0.0);
    float ring = pow(ringProfile, 1.0 / softness);
    float falloff = exp2(decayExponent * max(point.z, 0.0));

    float brush = ring * ring * falloff * point.w;
    float displacement = u_strength * 12.0 * brush;

    vec2 direction = delta * inversesqrt(max(distanceSquared, 0.0001));

    trailOffset += direction * displacement / max(size, vec2(1.0)) * u_uvScale;
  }
`;

const SHADER = /* glsl */ `
  ${SHADER_CONSTANTS}
  ${SHADER_COORDINATES}
  ${SHADER_DISPLACEMENT}

  vec2 displacedUv = uv + trailOffset;
  if (u_edges < 0.5) return clamp(displacedUv, 0.0, 1.0);
  if (u_edges < 1.5) return fract(displacedUv);
  return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);
`;

export const ripple = defineWebGLEffect({
  usesPointerTrail: true,
  glsl: SHADER,
  defaults: DEFAULTS,
  stringOptions: {
    edges: {
      values: ['clamp', 'wrap', 'mirror'],
    },
  },
});
