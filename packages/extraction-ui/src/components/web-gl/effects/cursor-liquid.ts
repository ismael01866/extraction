import { POINTER_TRAIL_LIFETIME, POINTER_TRAIL_POINT_COUNT } from '../engine/engine.constants';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  decay: 0.9,
  expand: 10,
  radius: 100,
  strength: 1,
} as const;

const SHADER_CONSTANTS = /* glsl */ `
  float brushRadius = max(min(size.x, size.y) * max(u_radius, 0.0) * 0.005, 0.001);
  vec2 displacement = vec2(0.0);
`;

const SHADER_TRAIL = /* glsl */ `
  for (int i = 0; i < ${POINTER_TRAIL_POINT_COUNT}; i++) {
    vec4 point = u_pointerTrail[i];
    if (point.w <= 0.0) continue;

    vec2 center = (point.xy - u_origin) / size + 0.5;
    if (center.x < 0.0 || center.x > 1.0 || center.y < 0.0 || center.y > 1.0) continue;

    float age = max(point.z, 0.0);
    float spread = brushRadius * (1.0 + age * max(u_expand, 0.0));
    vec2 distanceFromCenter = (v_uv - center) * size / spread;
    float distance = length(distanceFromCenter);
    float fade = 1.0 - smoothstep(${(POINTER_TRAIL_LIFETIME * 0.7).toFixed(3)}, ${POINTER_TRAIL_LIFETIME.toFixed(3)}, age);
    float envelope = exp(-distance * distance * 2.0 - age * max(u_decay, 0.0)) * fade;
    float wave = sin(distance * 10.0 - age * 2.0);
    vec2 direction = distanceFromCenter / max(distance, 0.001);
    displacement += direction * wave * envelope * point.w;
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
  return clamp(uv + offset / max(size, vec2(1.0)) * u_uvScale, 0.0, 1.0);
`;

export const cursorLiquid = defineWebGlEffect({
  usesPointerTrail: true,
  glsl: SHADER,
  defaults: DEFAULTS,
});
