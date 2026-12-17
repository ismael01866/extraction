import { defineWebGLEffect } from '../define-effect';
import { valueNoiseHelpers } from '../shared/noise';

const DEFAULTS = {
  distortion: 0.2,
  scale: 1,
  seed: 0,
  speed: 1,
} as const;

const HELPERS = (index: number) => /* glsl */ `
  float flowFbm${index}(vec2 point) {
    float value = 0.0;
    float amplitude = 0.55;
    float amplitudeTotal = 0.0;
    mat2 rotation = mat2(1.62, 1.17, -1.17, 1.62);

    for (int octave = 0; octave < 3; octave++) {
      value += flowNoise${index}(point) * amplitude;
      amplitudeTotal += amplitude;
      point = rotation * point + vec2(8.3, 1.7);
      amplitude *= 0.5;
    }

    return value / max(amplitudeTotal, 0.001);
  }

  vec3 flowDecodeColor${index}(float packedColor) {
    return vec3(
      floor(packedColor / 65536.0),
      floor(mod(packedColor / 256.0, 256.0)),
      mod(packedColor, 256.0)
    ) / 255.0;
  }

  vec3 flowPickColor${index}(float colorIndex) {
    if (colorIndex < 0.5) return flowDecodeColor${index}(u_color0);
    if (colorIndex < 1.5) return flowDecodeColor${index}(u_color1);
    if (colorIndex < 2.5) return flowDecodeColor${index}(u_color2);
    if (colorIndex < 3.5) return flowDecodeColor${index}(u_color3);
    if (colorIndex < 4.5) return flowDecodeColor${index}(u_color4);
    return flowDecodeColor${index}(u_color5);
  }

  vec3 flowPalette${index}(float position) {
    float colorCount = u_colorCount;
    float scaledPosition = clamp(position, 0.0, 1.0) * max(colorCount - 1.0, 0.0);
    float firstIndex = floor(scaledPosition);
    float blend = fract(scaledPosition);
    vec3 firstColor = flowPickColor${index}(firstIndex);
    vec3 secondColor = flowPickColor${index}(min(firstIndex + 1.0, colorCount - 1.0));
    return sqrt(mix(firstColor * firstColor, secondColor * secondColor, blend));
  }
`;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    float flowTime = u_time * u_speed * 0.055;
    float distortion = clamp(u_distortion, 0.0, 2.0);
    float scale = max(u_scale, 0.1);
    vec2 position =
      (uv - 0.5) * vec2(size.x / max(size.y, 1.0), 1.0) * (2.4 / scale);
    vec2 seedOffset = vec2(u_seed * 13.1, u_seed * 7.7);
    vec2 drift = vec2(flowTime * 0.8, -flowTime * 0.55);

    vec2 firstWarp = vec2(
      flowFbm__EFFECT_INDEX__(position + drift + seedOffset),
      flowFbm__EFFECT_INDEX__(position + vec2(5.2, 1.3) - drift.yx + seedOffset.yx)
    );
    vec2 secondWarp = vec2(
      flowFbm__EFFECT_INDEX__(
        position + firstWarp * 2.8 + vec2(1.7, 9.2) + drift * 0.65 + seedOffset * 1.7
      ),
      flowFbm__EFFECT_INDEX__(
        position + firstWarp * 2.8 + vec2(8.3, 2.8) - drift * 0.7 + seedOffset.yx * 1.4
      )
    );

    vec2 warpedPosition =
      position +
      (firstWarp - 0.5) * (2.4 * distortion) +
      (secondWarp - 0.5) * (1.8 * distortion);
    float field = flowFbm__EFFECT_INDEX__(warpedPosition + drift * 0.35);
    float detail = flowNoise__EFFECT_INDEX__(warpedPosition * 1.9 - drift * 0.65 + seedOffset);
    float billow = 1.0 - abs(field * 2.0 - 1.0);
    float vaporRidge = 1.0 - abs(detail * 2.0 - 1.0);
    float palettePosition = clamp(
      field * 0.72 + billow * 0.22 + (detail - 0.5) * 0.12,
      0.0,
      1.0
    );
    vec3 gradientColor = vec3(palettePosition);
    if (u_colorCount > 0.5) {
      gradientColor = flowPalette__EFFECT_INDEX__(palettePosition);
    }

    float foldLight = smoothstep(0.45, 0.95, billow) * 0.22;
    float vaporLight = smoothstep(0.62, 0.98, vaporRidge) * 0.1;
    float shadow = smoothstep(0.0, 0.5, billow) * 0.12;
    vec3 litGradientColor = clamp(gradientColor * (0.82 + foldLight + vaporLight - shadow), 0.0, 1.0);

    color.rgb = litGradientColor;
    color.a = 1.0;
  }
`;

export const flow = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) => `${valueNoiseHelpers('flow', index)}${HELPERS(index)}`,
  stringOptions: {
    colors: 'palette',
  },
});
