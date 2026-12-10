import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  radius: 200,
  strength: 12,
  frequency: 0.05,
  speed: 1,
} as const;

const SHADER_CONSTANTS = /* glsl */ `
  float radius = max(u_radius, 1.0);
  float falloff = exp(-pow(distanceToPointer / radius, 2.0) * 2.5) * presence;
`;

const SHADER_COORDINATES = /* glsl */ `
  vec2 delta = (uv - pointer) * size;
  float distanceToPointer = length(delta);

  vec2 direction = delta / max(distanceToPointer, 0.001);
  vec2 tangent = vec2(-direction.y, direction.x);
`;

const SHADER_DISPLACEMENT = /* glsl */ `
  float wave = sin(distanceToPointer * u_frequency - time * u_speed);

  vec2 radialDisplacement = direction * u_strength;
  vec2 tangentialDisplacement = tangent * u_strength * wave * 0.45;

  vec2 displacement = (radialDisplacement + tangentialDisplacement) * falloff / size;
`;

const SHADER = /* glsl */ `
  ${SHADER_COORDINATES}
  ${SHADER_CONSTANTS}
  ${SHADER_DISPLACEMENT}

  return clamp(uv + displacement, 0.0, 1.0);
`;

export const liquid = defineWebGlEffect({
  animated: true,
  glsl: SHADER,
  defaults: DEFAULTS,
});
