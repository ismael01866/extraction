import { defineWebGLEffect } from '../define-effect';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  angle: 45,
  offset: 0,
  scale: 4,
  softness: 0.01,
  speed: 1,
  strokeTaper: 0,
  strokeWidth: 0.25,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    float minDimension = max(min(size.x, size.y), 1.0);
    vec2 position = (uv - 0.5) * size / minDimension;
    float angle = radians(u_angle);
    vec2 stripeDirection = vec2(cos(angle), sin(angle));
    vec2 stripeNormal = vec2(-stripeDirection.y, stripeDirection.x);
    float stripeCoordinate =
      dot(position, stripeNormal) * max(u_scale, 0.1) +
      u_offset + u_time * u_speed * 0.2;
    float cycleIndex = floor(stripeCoordinate);
    float lineIndex = floor(stripeCoordinate + 0.5);
    float lineDistance = abs(fract(stripeCoordinate + 0.5) - 0.5);
    float maxRadius = 0.5 * (
      abs(stripeNormal.x) * size.x / minDimension +
      abs(stripeNormal.y) * size.y / minDimension
    );
    float radialFalloff = clamp(
      abs(dot(position, stripeNormal)) / max(maxRadius, 0.001),
      0.0,
      1.0
    );
    float strokeTaper = clamp(u_strokeTaper, 0.0, 1.0);
    float strokeWidth = max(u_strokeWidth, 0.0) * (1.0 - strokeTaper * radialFalloff);
    float softness = max(u_softness, 0.001);
    float line = 1.0 - smoothstep(strokeWidth, strokeWidth + softness, lineDistance);

    vec3 stripeColor = vec3(1.0 - line);
    if (u_colorCount > 0.5) {
      float paletteColorCount = max(u_colorCount, 2.0);
      float linePaletteIndex = mod(lineIndex * 2.0, paletteColorCount);
      float gapPaletteIndex = mod(cycleIndex * 2.0 + 1.0, paletteColorCount);
      float lastPalettePosition = paletteColorCount - 1.0;
      vec3 linePaletteColor = fillStripesPalette__EFFECT_INDEX__(
        linePaletteIndex / lastPalettePosition
      );
      vec3 gapPaletteColor = fillStripesPalette__EFFECT_INDEX__(
        gapPaletteIndex / lastPalettePosition
      );
      stripeColor = mix(gapPaletteColor, linePaletteColor, line);
    }

    color.rgb = stripeColor;
    color.a = 1.0;
  }
`;

export const stripes = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) => paletteHelpers('fillStripes', index),
  stringOptions: {
    colors: 'palette',
  },
});
