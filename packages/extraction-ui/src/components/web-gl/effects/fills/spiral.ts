import { defineWebGLEffect } from '../define-effect';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  centerX: 0.5,
  centerY: 0.5,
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
    vec2 center = vec2(u_centerX, u_centerY);
    vec2 position = (uv - center) * size / minDimension;
    float radius = length(position);
    float angleTurns = atan(position.y, position.x) * 0.15915494;
    float spiralCoordinate =
      radius * max(u_scale, 0.1) - angleTurns - u_time * u_speed * 0.08;
    float cycleIndex = floor(spiralCoordinate);
    float lineIndex = floor(spiralCoordinate + 0.5);
    float lineDistance = abs(fract(spiralCoordinate + 0.5) - 0.5);
    vec2 farthestCorner = max(center, 1.0 - center) * size / minDimension;
    float maxRadius = length(farthestCorner);
    float radialFalloff = clamp(radius / max(maxRadius, 0.001), 0.0, 1.0);
    float strokeTaper = clamp(u_strokeTaper, 0.0, 1.0);
    float strokeWidth = max(u_strokeWidth, 0.0) * (1.0 - strokeTaper * radialFalloff);
    float softness = max(u_softness, 0.001);
    float line = 1.0 - smoothstep(strokeWidth, strokeWidth + softness, lineDistance);

    vec3 spiralColor = vec3(1.0 - line);
    if (u_colorCount > 0.5) {
      float paletteColorCount = max(u_colorCount, 2.0);
      float linePaletteIndex = mod(lineIndex * 2.0, paletteColorCount);
      float gapPaletteIndex = mod(cycleIndex * 2.0 + 1.0, paletteColorCount);
      float lastPalettePosition = paletteColorCount - 1.0;
      vec3 linePaletteColor = fillSpiralPalette__EFFECT_INDEX__(
        linePaletteIndex / lastPalettePosition
      );
      vec3 gapPaletteColor = fillSpiralPalette__EFFECT_INDEX__(
        gapPaletteIndex / lastPalettePosition
      );
      spiralColor = mix(gapPaletteColor, linePaletteColor, line);
    }

    color.rgb = spiralColor;
    color.a = 1.0;
  }
`;

export const spiral = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) => paletteHelpers('fillSpiral', index),
  stringOptions: {
    colors: 'palette',
  },
});
