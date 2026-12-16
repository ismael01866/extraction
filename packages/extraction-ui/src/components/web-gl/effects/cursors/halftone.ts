import { defineWebGLEffect } from '../define-effect';
import { HALFTONE_COLOR } from '../shared/halftone-color';

const DEFAULTS = {
  angle: 0,
  contrast: 1,
  pixelSize: 4,
  radiusPx: 100,
  softness: 1,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  float radius = max(u_radiusPx, 1.0);
  float softness = max(u_softness * 1.5, 0.05);
  float normalizedDistance = length((v_uv - pointer) * size) / radius;
  float falloff = exp(-2.0 * pow(normalizedDistance / softness, 2.0)) * u_presence;
  float amount = falloff * clamp(u_strength, 0.0, 1.0);
  float halftoneAngle = u_angle;
  float halftoneContrast = u_contrast;
  ${HALFTONE_COLOR}
`;

export const halftone = defineWebGLEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
