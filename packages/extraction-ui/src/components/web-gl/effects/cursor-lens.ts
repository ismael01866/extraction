import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  magnification: 1.2,
  radius: 100,
  softness: 1,
} as const;

const SHADER_COORDINATES = /* glsl */ `
  vec2 fitScale = max(u_uvScale, vec2(0.0001));
  vec2 lensPointer = (pointer - 0.5) * fitScale + 0.5;
  vec2 offset = uv - lensPointer;

  float distanceToPointer = length((offset / fitScale) * size);
`;

const SHADER_FALLOFF = /* glsl */ `
  float radius = max(u_radius, 1.0);
  float softness = max(u_softness * 2.0, 0.05);

  float normalizedDistance = distanceToPointer / radius;
  float falloff = exp(
    -2.0 * normalizedDistance * normalizedDistance / (softness * softness)
  ) * presence;
`;

const SHADER_MAGNIFICATION = /* glsl */ `
  float magnification = max(u_magnification, 1.0);
  vec2 magnifiedUv = lensPointer + offset / magnification;
`;

const SHADER = /* glsl */ `
  ${SHADER_COORDINATES}
  ${SHADER_FALLOFF}
  ${SHADER_MAGNIFICATION}

  return clamp(mix(uv, magnifiedUv, falloff), 0.0, 1.0);
`;

export const cursorLens = defineWebGlEffect({
  glsl: SHADER,
  defaults: DEFAULTS,
});
