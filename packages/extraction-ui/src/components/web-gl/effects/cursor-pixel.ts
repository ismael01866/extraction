import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  decay: 0.9,
  radius: 4,
  radiusCells: 12,
  strength: 1,
} as const;

const SHADER_GRID = /* glsl */ `
  float gridSize = max(floor(u_radiusCells + 0.5), 1.0);
  vec2 gridUv = (floor(uv * gridSize) + 0.5) / gridSize;
`;

const SHADER_DISPLACEMENT = /* glsl */ `
  vec2 displacement = texture2D(u_pixelGrid, gridUv).rg * u_strength;

  return clamp(uv - displacement, 0.0, 1.0);
`;

const SHADER = /* glsl */ `
  ${SHADER_GRID}
  ${SHADER_DISPLACEMENT}
`;

export const cursorPixel = defineWebGlEffect({
  glsl: SHADER,
  defaults: DEFAULTS,
});
