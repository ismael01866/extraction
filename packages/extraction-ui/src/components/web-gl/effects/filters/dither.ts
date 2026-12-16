import { defineWebGLEffect } from '../define-effect';
import { createDitherThresholdHelper } from '../shared/dither-pattern';

const DEFAULTS = {
  angle: 0,
  bloom: 0.5,
  contrast: 1.2,
  detail: 0.5,
  matrixSize: 4,
  pixelSize: 2,
  quantizationLevels: 8,
  strength: 1,
} as const;

const PALETTE_HELPERS = (index: number) => {
  const colorSlots = ['color0', 'color1', 'color2', 'color3', 'color4', 'color5'];
  const colorCases = colorSlots
    .map((name, slot) => `if (index < ${slot + 0.5}) return ditherDecodeColor${index}(u_${name});`)
    .join('\n    ');
  const fallbackColor = colorSlots[colorSlots.length - 1] ?? 'color0';

  return /* glsl */ `
  ${createDitherThresholdHelper(index)}

  vec3 ditherDecodeColor${index}(float packedColor) {
    return vec3(
      floor(packedColor / 65536.0),
      floor(mod(packedColor / 256.0, 256.0)),
      mod(packedColor, 256.0)
    ) / 255.0;
  }

  vec3 ditherPickColor${index}(float index) {
    ${colorCases}
    return ditherDecodeColor${index}(u_${fallbackColor});
  }

  vec3 ditherPalette${index}(float luminance) {
    float colorCount = u_colorCount;
    float scaledPosition = clamp(luminance, 0.0, 1.0) * max(colorCount - 1.0, 0.0);
    float firstIndex = floor(scaledPosition);
    float blend = fract(scaledPosition);
    vec3 firstColor = ditherPickColor${index}(firstIndex);
    vec3 secondColor = ditherPickColor${index}(min(firstIndex + 1.0, colorCount - 1.0));
    return sqrt(mix(firstColor * firstColor, secondColor * secondColor, blend));
  }
`;
};

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_CELL = /* glsl */ `
  float amount = clamp(u_strength, 0.0, 1.0);

  if (amount > 0.001) {
    float cellSize = max(u_pixelSize, 1.0);
    vec2 cell = v_uv * size / cellSize;
    vec2 cellOffset = fract(cell) - 0.5;
    vec2 cellCenterUv = clamp(uv - cellOffset * cellSize / size * u_uvScale, 0.0, 1.0);
    float angle = radians(u_angle);
    vec2 flowDirection = vec2(cos(angle), sin(angle));
    vec3 cellColor = vec3(1.0);
    float luminance = 0.0;
`;

const SHADER_PROCEDURAL_LUMINANCE = /* glsl */ `
  if (u_mediaKind > 0.5) {
    vec2 surfaceUv = vec2(cellCenterUv.x * size.x / max(size.y, 1.0), cellCenterUv.y);
    vec2 flowSpace = vec2(
      dot(surfaceUv, flowDirection),
      dot(surfaceUv, vec2(-flowDirection.y, flowDirection.x))
    );
    vec2 fieldPosition = flowSpace * vec2(3.0, 6.0);
    float broadField =
      0.5 + 0.25 * sin(fieldPosition.x + sin(fieldPosition.y)) +
      0.2 * cos(fieldPosition.y * 0.8 + cos(fieldPosition.x * 0.7));
    float detailField = 0.5 + 0.25 * sin(fieldPosition.x * 2.7 + cos(fieldPosition.y * 2.1));
    luminance = mix(
      broadField,
      broadField + (detailField - 0.5) * 0.5,
      clamp(u_detail, 0.0, 1.0)
    );
    color.a = 1.0;
  } else {
    cellColor = texture2D(t_map, clamp(cellCenterUv, 0.0, 1.0)).rgb;
    luminance = dot(cellColor, vec3(0.299, 0.587, 0.114));
  }
`;

const SHADER_DITHER_PATTERN = /* glsl */ `
  luminance = (luminance - 0.5) * u_contrast + 0.5;

  vec2 hotspot = vec2(0.5);
  float bloom = exp(-3.0 * length(cellCenterUv - hotspot)) * clamp(u_bloom, 0.0, 1.0) * 0.2;
  float grain = (fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453) - 0.5) * u_detail * 0.08;
  luminance = clamp(luminance + bloom + grain, 0.0, 1.0);

  float matrixSize = 8.0;
  if (u_matrixSize < 3.0) {
    matrixSize = 2.0;
  } else if (u_matrixSize < 6.0) {
    matrixSize = 4.0;
  }

  float threshold = ditherThreshold__EFFECT_INDEX__(cell, matrixSize);
  float levels = max(u_quantizationLevels, 2.0) - 1.0;
  float ditheredLuminance = clamp(floor(luminance * levels + threshold) / levels, 0.0, 1.0);
  vec3 ditheredColor = ditherPalette__EFFECT_INDEX__(ditheredLuminance);

  if (u_colorCount < 0.0) {
    float sourceLuminance = dot(cellColor, vec3(0.299, 0.587, 0.114));
    ditheredColor = cellColor * clamp(ditheredLuminance / max(sourceLuminance, 0.001), 0.0, 2.0);
  }

  color.rgb = mix(color.rgb, ditheredColor, amount);
  }
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_CELL}
  ${SHADER_PROCEDURAL_LUMINANCE}
  ${SHADER_DITHER_PATTERN}
`;

export const dither = defineWebGLEffect({
  helpers: PALETTE_HELPERS,
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  stringOptions: {
    colors: 'palette',
  },
});
