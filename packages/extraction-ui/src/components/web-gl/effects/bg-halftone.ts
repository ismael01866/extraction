import { HALFTONE_COLOR } from './cursor-halftone';
import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  contrast: 1,
  pixel: 4,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  float halftoneAngle = u_angle;
  float halftoneContrast = u_contrast;
  float amount = clamp(u_strength, 0.0, 1.0);
  ${HALFTONE_COLOR}
`;

export const bgHalftone = defineWebGLEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
