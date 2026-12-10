import { defineWebGlEffect } from './define-effect';

export const dither = defineWebGlEffect({
  defaults: {},
  glsl: /* glsl */ `
    return uv;
  `,
});
