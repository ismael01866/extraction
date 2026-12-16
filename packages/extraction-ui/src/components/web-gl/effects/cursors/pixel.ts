import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  decay: 0.9,
  edges: 0,
  gridSize: 12,
  influenceRadius: 4,
  strength: 1,
} as const;

const SHADER_GRID = /* glsl */ `
  float gridSize = max(floor(u_gridSize + 0.5), 1.0);
  vec2 gridUv = (floor(uv * gridSize) + 0.5) / gridSize;
`;

const SHADER_DISPLACEMENT = /* glsl */ `
  vec2 displacement = texture2D(u_pixelGrid, gridUv).rg * u_strength;
  vec2 displacedUv = uv - displacement;
  if (u_edges < 0.5) return clamp(displacedUv, 0.0, 1.0);
  if (u_edges < 1.5) return fract(displacedUv);
  return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);
`;

const SHADER = /* glsl */ `
  ${SHADER_GRID}
  ${SHADER_DISPLACEMENT}
`;

export const pixel = defineWebGLEffect({
  glsl: SHADER,
  defaults: DEFAULTS,
  stringOptions: {
    edges: {
      values: ['clamp', 'wrap', 'mirror'],
    },
  },
});
