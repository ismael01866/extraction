import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  speed: 1,
  strength: 2,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
    float animation = 0.65 + 0.35 * cos(u_time * u_speed);
    float angle = radians(u_angle);
    vec2 direction = vec2(cos(angle), sin(angle));
    vec2 chromaticOffset = direction * vec2(
      u_strength * animation / max(size.x, 1.0),
      u_strength * animation / max(size.y, 1.0)
    ) * u_uvScale;

    vec4 originalColor = texture2D(t_map, uv);
    color.r += texture2D(t_map, clamp(uv + chromaticOffset, 0.0, 1.0)).r - originalColor.r;
    color.b += texture2D(t_map, clamp(uv - chromaticOffset, 0.0, 1.0)).b - originalColor.b;
`;

export const bgChromatic = defineWebGLEffect({
  animated: 'always',
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
});
