import { defineWebGLEffect } from '../define-effect';
import { valueNoiseHelpers } from '../shared/noise';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  balance: 0.5,
  contrast: 1,
  intensity: 1,
  scale: 1,
  speed: 1,
  warp: 0.5,
} as const;

const HELPERS = (index: number) => /* glsl */ `
  float plasmaFbm${index}(vec2 point) {
    float value = 0.0;
    float amplitude = 0.5;
    float amplitudeTotal = 0.0;
    mat2 rotation = mat2(1.62, 1.17, -1.17, 1.62);

    for (int octave = 0; octave < 3; octave++) {
      value += plasmaNoise${index}(point) * amplitude;
      amplitudeTotal += amplitude;
      point = rotation * point + vec2(8.3, 1.7);
      amplitude *= 0.5;
    }

    return value / max(amplitudeTotal, 0.001);
  }
`;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    float aspect = size.x / max(size.y, 1.0);
    float scale = max(u_scale, 0.1);
    float plasmaTime = u_time * u_speed * 0.08;
    vec2 point = (uv - 0.5) * vec2(aspect, 1.0) * scale;
    vec2 warpField = vec2(
      plasmaFbm__EFFECT_INDEX__(
        point * 0.82 + vec2(2.7 + plasmaTime * 0.17, 8.1 - plasmaTime * 0.12)
      ),
      plasmaFbm__EFFECT_INDEX__(
        point * 0.82 + vec2(7.4 - plasmaTime * 0.13, 1.9 + plasmaTime * 0.19)
      )
    );
    vec2 warpedPoint = point + (warpField - 0.5) * clamp(u_warp, 0.0, 1.0) * 3.2;
    float field = plasmaFbm__EFFECT_INDEX__(
      warpedPoint * 1.35 + vec2(plasmaTime * 0.3, -plasmaTime * 0.22)
    );
    float ridge = 1.0 - abs(field * 2.0 - 1.0);
    float pattern = mix(field, ridge, 0.62);
    float contrasted = clamp((pattern - 0.5) * max(u_contrast, 0.0) + 0.5, 0.0, 1.0);
    float balancePower = mix(2.6, 0.45, clamp(u_balance, 0.0, 1.0));
    float palettePosition = pow(contrasted, balancePower);
    float glow = 1.0 - exp(-palettePosition * max(u_intensity, 0.0) * 1.2);
    vec3 plasmaColor = vec3(palettePosition);

    if (u_colorCount > 0.5) {
      plasmaColor = fillPlasmaPalette__EFFECT_INDEX__(palettePosition);
    }

    color.rgb = clamp(plasmaColor * glow, 0.0, 1.0);
    color.a = 1.0;
  }
`;

export const plasma = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) =>
    `${valueNoiseHelpers('plasma', index)}${HELPERS(index)}${paletteHelpers('fillPlasma', index)}`,
  stringOptions: {
    colors: 'palette',
  },
});
