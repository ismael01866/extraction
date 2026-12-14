import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  angle: 0,
  bg: 0x000000,
  bgOpacity: 1,
  bloom: 0.5,
  contrast: 1,
  detail: 0.5,
  levels: 8,
  matrix: 4,
  pixel: 2,
  strength: 1,
} as const;

const PALETTE_HELPERS = (index: number) => {
  const colorSlots = ['color0', 'color1', 'color2', 'color3', 'color4', 'color5'];
  const colorCases = colorSlots
    .map(
      (name, slot) => `if (index < ${slot + 0.5}) return bgDitherDecodeColor${index}(u_${name});`,
    )
    .join('\n    ');

  const fallbackColor = colorSlots[colorSlots.length - 1] ?? 'bg';

  return /* glsl */ `
  vec3 bgDitherDecodeColor${index}(float packedColor) {
    return vec3(
      floor(packedColor / 65536.0),
      floor(mod(packedColor / 256.0, 256.0)),
      mod(packedColor, 256.0)
    ) / 255.0;
  }

  vec3 bgDitherPickColor${index}(float index) {
    ${colorCases}
    return bgDitherDecodeColor${index}(u_${fallbackColor});
  }

  vec3 bgDitherPalette${index}(float luminance) {
    float count = u_colorCount;
    float position = clamp(luminance, 0.0, 1.0) * count;
    float index = floor(min(position, count - 0.001));
    float blend = position - index;
    vec3 first = bgDitherDecodeColor${index}(u_bg);
    if (index >= 0.5) {
      first = bgDitherPickColor${index}(index - 1.0);
    }
    vec3 second = bgDitherPickColor${index}(index);
    return sqrt(mix(first * first, second * second, blend));
  }
`;
};

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_CELL = /* glsl */ `
  float amount = clamp(u_strength, 0.0, 1.0);

  if (amount > 0.001) {
    float cellSize = max(u_pixel, 1.0);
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
  if (u_matrix < 3.0) {
    matrixSize = 2.0;
  } else if (u_matrix < 6.0) {
    matrixSize = 4.0;
  }

  vec2 pattern = mod(floor(cell), matrixSize);
  vec2 halfPattern = floor(pattern * 0.5);
  vec2 quarterPattern = floor(halfPattern * 0.5);
  float lowOrder = fract(pattern.x * 0.5 + pattern.y * pattern.y * 0.75);
  float midOrder = fract(halfPattern.x * 0.5 + halfPattern.y * halfPattern.y * 0.75);
  float highOrder = fract(quarterPattern.x * 0.5 + quarterPattern.y * quarterPattern.y * 0.75);

  float threshold = lowOrder;
  if (matrixSize >= 3.0 && matrixSize < 6.0) {
    threshold = midOrder * 0.25 + lowOrder;
  } else if (matrixSize >= 6.0) {
    threshold = highOrder * 0.0625 + midOrder * 0.25 + lowOrder;
  }

  float levels = max(u_levels, 2.0) - 1.0;
  float ditheredLuminance = clamp(floor(luminance * levels + threshold) / levels, 0.0, 1.0);
  vec3 ditheredColor = bgDitherPalette__EFFECT_INDEX__(ditheredLuminance);

  if (u_colorCount < 0.0) {
    float sourceLuminance = dot(cellColor, vec3(0.299, 0.587, 0.114));
    ditheredColor = cellColor * clamp(ditheredLuminance / max(sourceLuminance, 0.001), 0.0, 2.0);
  } else {
    float backgroundWeight = (1.0 - ditheredLuminance) * amount;
    color.a *= mix(1.0, clamp(u_bgOpacity, 0.0, 1.0), backgroundWeight);
  }

  color.rgb = mix(color.rgb, ditheredColor, amount);
  }
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_CELL}
  ${SHADER_PROCEDURAL_LUMINANCE}
  ${SHADER_DITHER_PATTERN}
`;

export const bgDither = defineWebGlEffect({
  helpers: PALETTE_HELPERS,
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  stringOptions: {
    bg: 'hex',
    colors: 'palette',
  },
});
