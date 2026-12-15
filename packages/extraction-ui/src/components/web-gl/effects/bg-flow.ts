import { defineWebGLEffect } from './define-effect';

const DEFAULTS = {
  distortion: 0.5,
  seed: 0,
  speed: 1,
} as const;

const HELPERS = (index: number) => /* glsl */ `
  vec3 bgFlowDecodeColor${index}(float packedColor) {
    return vec3(
      floor(packedColor / 65536.0),
      floor(mod(packedColor / 256.0, 256.0)),
      mod(packedColor, 256.0)
    ) / 255.0;
  }

  vec3 bgFlowPickColor${index}(float colorIndex) {
    if (colorIndex < 0.5) return bgFlowDecodeColor${index}(u_color0);
    if (colorIndex < 1.5) return bgFlowDecodeColor${index}(u_color1);
    if (colorIndex < 2.5) return bgFlowDecodeColor${index}(u_color2);
    if (colorIndex < 3.5) return bgFlowDecodeColor${index}(u_color3);
    if (colorIndex < 4.5) return bgFlowDecodeColor${index}(u_color4);
    return bgFlowDecodeColor${index}(u_color5);
  }

  vec3 bgFlowPalette${index}(float position) {
    float colorCount = u_colorCount;
    float scaledPosition = clamp(position, 0.0, 1.0) * max(colorCount - 1.0, 0.0);
    float firstIndex = floor(scaledPosition);
    float blend = fract(scaledPosition);
    vec3 firstColor = bgFlowPickColor${index}(firstIndex);
    vec3 secondColor = bgFlowPickColor${index}(min(firstIndex + 1.0, colorCount - 1.0));
    return sqrt(mix(firstColor * firstColor, secondColor * secondColor, blend));
  }

  float bgFlowHash${index}(vec3 point) {
    point = fract(point * 0.1031);
    point += dot(point, point.yxz + 33.33);
    return fract((point.x + point.y) * point.z);
  }

  float bgFlowNoise${index}(vec3 point) {
    vec3 cell = floor(point);
    vec3 blend = fract(point);
    blend = blend * blend * (3.0 - 2.0 * blend);
    float c000 = bgFlowHash${index}(cell);
    float c100 = bgFlowHash${index}(cell + vec3(1.0, 0.0, 0.0));
    float c010 = bgFlowHash${index}(cell + vec3(0.0, 1.0, 0.0));
    float c110 = bgFlowHash${index}(cell + vec3(1.0, 1.0, 0.0));
    float c001 = bgFlowHash${index}(cell + vec3(0.0, 0.0, 1.0));
    float c101 = bgFlowHash${index}(cell + vec3(1.0, 0.0, 1.0));
    float c011 = bgFlowHash${index}(cell + vec3(0.0, 1.0, 1.0));
    float c111 = bgFlowHash${index}(cell + vec3(1.0, 1.0, 1.0));
    float lower = mix(mix(c000, c100, blend.x), mix(c010, c110, blend.x), blend.y);
    float upper = mix(mix(c001, c101, blend.x), mix(c011, c111, blend.x), blend.y);
    return mix(lower, upper, blend.z);
  }
`;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    float flowTime = u_time * u_speed * 0.078;
    float seedOffset = u_seed * 0.18;
    float distortion = clamp(u_distortion, 0.0, 2.0);
    vec2 position = (uv - 0.5) * vec2(size.x / max(size.y, 1.0), 1.0);

    float rotation = (
      bgFlowNoise__EFFECT_INDEX__(vec3(position * 0.84, flowTime * 0.38 + seedOffset)) - 0.5
    ) * 6.28318530718 * distortion;
    float rotationCos = cos(rotation);
    float rotationSin = sin(rotation);
    position = vec2(
      position.x * rotationCos - position.y * rotationSin,
      position.x * rotationSin + position.y * rotationCos
    );

    float shearTime = flowTime * 1.9;
    position.x += sin(position.y * 4.9 + shearTime) * 0.021 * distortion;
    position.y += sin(position.x * 7.7 + shearTime) * 0.038 * distortion;

    vec2 firstWarp = vec2(
      bgFlowNoise__EFFECT_INDEX__(
        vec3(position * 1.95 + vec2(5.05, 1.45), flowTime * 0.48 + seedOffset)
      ),
      bgFlowNoise__EFFECT_INDEX__(
        vec3(position * 1.95 + vec2(1.85, 9.05), flowTime * 0.48 + seedOffset)
      )
    ) - 0.5;
    position += firstWarp * 0.48 * distortion;

    vec2 secondWarp = vec2(
      bgFlowNoise__EFFECT_INDEX__(
        vec3(position * 1.55 + vec2(8.45, 2.65), flowTime * 0.32 + seedOffset)
      ),
      bgFlowNoise__EFFECT_INDEX__(
        vec3(position * 1.55 + vec2(2.95, 7.55), flowTime * 0.32 + seedOffset)
      )
    ) - 0.5;
    position += secondWarp * 0.38 * distortion;

    float firstBlend = bgFlowNoise__EFFECT_INDEX__(
      vec3(position * 1.75, flowTime * 0.32 + seedOffset)
    );
    float edgeHardness = pow(clamp(0.5 + firstWarp.x, 0.0, 1.0), 1.45);
    float edgeWidth = mix(0.3, 0.01, edgeHardness);
    float firstZone = smoothstep(0.5 - edgeWidth, 0.5 + edgeWidth, firstBlend);
    float secondZone = smoothstep(0.5 - edgeWidth, 0.5 + edgeWidth, secondWarp.x + 0.5);

    float palettePosition = clamp((firstZone + secondZone) * 0.5, 0.0, 1.0);
    vec3 gradientColor = vec3(palettePosition);
    if (u_colorCount > 0.5) {
      gradientColor = bgFlowPalette__EFFECT_INDEX__(palettePosition);
    }

    float firstFold = 1.0 - abs(firstZone * 2.0 - 1.0);
    float secondFold = 1.0 - abs(secondZone * 2.0 - 1.0);
    float foldHighlight = max(firstFold, secondFold) * edgeHardness;
    float surfaceLight = 0.92 + (secondWarp.y - 0.5) * 0.13;
    vec3 litGradientColor =
      clamp(gradientColor * surfaceLight * (1.0 + foldHighlight * 0.33), 0.0, 1.0);

    color.rgb = litGradientColor;
    color.a = 1.0;
  }
`;

export const bgFlow = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: HELPERS,
  stringOptions: {
    colors: 'palette',
  },
});
