import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  speed: 1,
  strength: 8,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
    float animation = 0.65 + 0.35 * cos(u_time * u_speed);
    vec2 chromaticOffset = vec2(u_strength * animation / max(size.x, 1.0), 0.0) * u_uvScale;

    vec4 originalColor = texture2D(t_map, uv);
    color.r += texture2D(t_map, clamp(uv + chromaticOffset, 0.0, 1.0)).r - originalColor.r;
    color.b += texture2D(t_map, clamp(uv - chromaticOffset, 0.0, 1.0)).b - originalColor.b;
`;

export const bgChromatic = defineWebGlEffect({
  animated: 'always',
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
