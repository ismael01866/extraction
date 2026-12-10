import { defineWebGlEffect } from './define-effect';

export const lens = defineWebGlEffect({
  defaults: {
    radius: 200,
    magnification: 1.5,
    softness: 2,
  },
  glsl: /* glsl */ `
    vec2 fitScale = max(u_uvScale, vec2(0.0001));
    vec2 lensPointer = (pointer - 0.5) * fitScale + 0.5;
    vec2 offset = uv - lensPointer;
    float distanceToPointer = length((offset / fitScale) * size);
    float radius = max(u_radius, 1.0);
    float softness = max(u_softness, 0.05);
    float normalizedDistance = distanceToPointer / radius;
    float falloff =
      exp(-2.0 * normalizedDistance * normalizedDistance / (softness * softness)) * presence;
    float magnification = max(u_magnification, 1.0);
    vec2 magnifiedUv = lensPointer + offset / magnification;

    return clamp(mix(uv, magnifiedUv, falloff), 0.0, 1.0);
  `,
});
