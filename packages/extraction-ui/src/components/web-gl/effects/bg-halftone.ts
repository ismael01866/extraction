import { HALFTONE_COLOR } from './cursor-halftone';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  pixel: 4,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  float amount = clamp(u_strength, 0.0, 1.0);
  ${HALFTONE_COLOR}
`;

export const bgHalftone = defineWebGlEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
