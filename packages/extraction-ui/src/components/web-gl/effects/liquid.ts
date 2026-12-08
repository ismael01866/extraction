import { defineWebGlEffect } from './define-effect';

export const liquid = defineWebGlEffect({
  defaults: {
    radius: 100,
    strength: 18,
    frequency: 0.045,
    speed: 2.4,
  },
  glsl: /* glsl */ `
    vec2 delta = (uv - pointer) * size;
    float distanceToPointer = length(delta);
    float radius = max(u_radius, 1.0);
    float falloff = exp(-pow(distanceToPointer / radius, 2.0) * 2.5) * presence;
    vec2 direction = delta / max(distanceToPointer, 0.001);
    vec2 tangent = vec2(-direction.y, direction.x);
    float wave = sin(distanceToPointer * u_frequency - time * u_speed);

    uv += direction * (u_strength / size) * falloff;
    uv += tangent * (u_strength / size) * wave * falloff * 0.45;
    return clamp(uv, 0.0, 1.0);
  `,
});
