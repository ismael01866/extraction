import { POINTER_TRAIL_LIFETIME, POINTER_TRAIL_POINT_COUNT } from '../../engine/shared/constants';
import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  decay: 0.9,
  edges: 0,
  radiusPercent: 100,
  trailExpansion: 10,
  strength: 1,
} as const;

const SHADER_CONSTANTS = /* glsl */ `
  float brushRadius = max(min(size.x, size.y) * max(u_radiusPercent, 0.0) * 0.005, 0.001);
  vec2 displacement = vec2(0.0);
`;

const SHADER_TRAIL = /* glsl */ `
  for (int i = 0; i < ${POINTER_TRAIL_POINT_COUNT}; i++) {
    vec4 point = u_pointerTrail[i];
    if (point.w <= 0.0) continue;

    vec2 center = (point.xy - u_origin) / size + 0.5;
    if (center.x < 0.0 || center.x > 1.0 || center.y < 0.0 || center.y > 1.0) continue;

    vec2 trailDirection = vec2(0.0);
    if (i < ${POINTER_TRAIL_POINT_COUNT - 1}) {
      vec4 olderPoint = u_pointerTrail[i + 1];
      vec2 segment = point.xy - olderPoint.xy;
      float segmentLength = length(segment);
      if (olderPoint.w > 0.0 && segmentLength > 0.001) {
        trailDirection = segment / segmentLength;
      }
    }

    float age = max(point.z, 0.0);
    float spread = brushRadius * (1.0 + age * max(u_trailExpansion, 0.0));
    vec2 distanceFromCenter = (v_uv - center) * size / spread;
    float distance = length(distanceFromCenter);
    float fade = 1.0 - smoothstep(${(POINTER_TRAIL_LIFETIME * 0.7).toFixed(3)}, ${POINTER_TRAIL_LIFETIME.toFixed(3)}, age);
    float envelope = exp(-distance * distance * 1.9 - age * max(u_decay, 0.0)) * fade;
    vec2 direction = distanceFromCenter / max(distance, 0.001);
    float alignment = dot(direction, trailDirection);
    vec2 flowDirection = direction + trailDirection * 0.28;
    flowDirection /= max(length(flowDirection), 0.001);
    float wave = sin(distance * 9.6 - age * 1.8 + alignment * 0.24);
    displacement += flowDirection * wave * envelope * point.w;
  }
`;

const SHADER = /* glsl */ `
  ${SHADER_CONSTANTS}
  ${SHADER_TRAIL}

  vec2 cursorDelta = (v_uv - 0.5) * size + u_origin - u_cursor;
  float cursorRadius = max(min(brushRadius * 0.4, 48.0), 1.0);
  float cursorRadiusSquared = cursorRadius * cursorRadius;
  float cursorMask = smoothstep(
    cursorRadiusSquared * 0.25,
    cursorRadiusSquared * 4.0,
    dot(cursorDelta, cursorDelta)
  );
  displacement *= cursorMask;

  vec2 offset = displacement * u_strength * min(size.x, size.y) * 0.002;
  vec2 displacedUv = uv + offset / max(size, vec2(1.0)) * u_uvScale;
  if (u_edges < 0.5) return clamp(displacedUv, 0.0, 1.0);
  if (u_edges < 1.5) return fract(displacedUv);
  return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);
`;

export const liquid = defineWebGLEffect({
  usesPointerTrail: true,
  glsl: SHADER,
  defaults: DEFAULTS,
  stringOptions: {
    edges: {
      values: ['clamp', 'wrap', 'mirror'],
    },
  },
});
