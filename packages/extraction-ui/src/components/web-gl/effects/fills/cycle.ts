import { defineWebGLEffect } from '../define-effect';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  angle: 0,
  scale: 0.1,
  speed: 0.1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    vec2 position = (uv - 0.5) * size;
    float angle = radians(u_angle);
    vec2 direction = vec2(cos(angle), sin(angle));
    float extent = 0.5 * (
      abs(direction.x) * size.x +
      abs(direction.y) * size.y
    );
    float gradientPosition = dot(position, direction) / max(2.0 * extent, 1.0);
    float sweepPosition = gradientPosition + 0.5;
    float cyclePosition = fract(
      sweepPosition * max(u_scale, 0.0) * 0.2 + u_time * u_speed
    );

    vec3 cycleColor = vec3(1.0 - abs(cyclePosition * 2.0 - 1.0));
    if (u_colorCount > 0.5) {
      cycleColor = fillCyclePalette__EFFECT_INDEX__(cyclePosition);
    }

    color.rgb = cycleColor;
    color.a = 1.0;
  }
`;

export const cycle = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) => paletteHelpers('fillCycle', index, true),
  stringOptions: {
    colors: 'palette',
  },
});
