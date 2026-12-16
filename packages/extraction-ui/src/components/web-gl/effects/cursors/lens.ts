import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  edges: 0,
  magnification: 1.2,
  radiusPx: 100,
  softness: 1,
} as const;

const SHADER_COORDINATES = /* glsl */ `
  vec2 fitScale = max(u_uvScale, vec2(0.0001));
  vec2 lensPointer = (pointer - 0.5) * fitScale + 0.5;
  vec2 offset = uv - lensPointer;

  float distanceToPointer = length((offset / fitScale) * size);
`;

const SHADER_FALLOFF = /* glsl */ `
  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness * 1.5, 0.05);

  float normalizedDistance = distanceToPointer / radius;
  float falloff = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * presence;
`;

const SHADER_MAGNIFICATION = /* glsl */ `
  float magnification = max(u_magnification, 1.0);
  vec2 magnifiedUv = lensPointer + offset / magnification;
`;

const SHADER = /* glsl */ `
  ${SHADER_COORDINATES}
  ${SHADER_FALLOFF}
  ${SHADER_MAGNIFICATION}

  vec2 distortedUv = mix(uv, magnifiedUv, falloff);
  if (u_edges < 0.5) return clamp(distortedUv, 0.0, 1.0);
  if (u_edges < 1.5) return fract(distortedUv);
  return 1.0 - abs(mod(distortedUv, 2.0) - 1.0);
`;

export const lens = defineWebGLEffect({
  glsl: SHADER,
  defaults: DEFAULTS,
  stringOptions: {
    edges: {
      values: ['clamp', 'wrap', 'mirror'],
    },
  },
});
