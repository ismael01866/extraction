import { defineWebGLEffect } from '../define-effect';
import { valueNoiseHelpers } from '../shared/noise';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  distortion: 0.55,
  scale: 1,
  seed: 0,
  smoothness: 1.2,
  speed: 0.7,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  if (u_mediaKind > 0.5) {
    float meshTime = u_time * u_speed * 0.06;
    float aspect = size.x / max(size.y, 1.0);
    float scale = max(u_scale, 0.1);
    vec2 position = (uv - 0.5) * vec2(aspect, 1.0) / scale;
    float warpX = meshNoise__EFFECT_INDEX__(
      vec2(position.x * 2.2 + u_seed * 0.17 + 3.1, position.y * 2.2 - meshTime)
    );
    float warpY = meshNoise__EFFECT_INDEX__(
      vec2(position.x * 2.2 - 5.3 + meshTime * 0.73, position.y * 2.2 + u_seed * 0.13 + 7.7)
    );
    vec2 query = position + (vec2(warpX, warpY) - 0.5) * u_distortion * 0.56;
    float blendExponent = 2.6 / max(u_smoothness, 0.5);
    float weightedPosition = 0.0;
    float weightTotal = 0.0;

    for (int anchorIndex = 0; anchorIndex < 6; anchorIndex++) {
      float pointIndex = float(anchorIndex);
      float column = mod(pointIndex, 3.0);
      float row = floor(pointIndex / 3.0);
      vec2 basePosition = vec2(
        (column - 1.0) * 0.48 * aspect,
        (row - 0.5) * 0.56
      );
      vec2 jitter = (
        vec2(
          meshHash__EFFECT_INDEX__(vec2(pointIndex + 1.0, u_seed + 5.4)),
          meshHash__EFFECT_INDEX__(vec2(pointIndex + 8.0, u_seed + 21.7))
        ) - 0.5
      ) * 0.14;
      float phase = pointIndex * 2.399963 + u_seed * 0.61;
      vec2 drift = vec2(
        sin(meshTime * 0.8 + phase),
        cos(meshTime * 0.67 + phase * 1.31)
      ) * 0.075 * u_distortion;
      vec2 anchor = basePosition + jitter + drift;
      vec2 delta = query - anchor;
      float weight = 1.0 / pow(dot(delta, delta) + 0.02, blendExponent);

      weightedPosition += (pointIndex / 5.0) * weight;
      weightTotal += weight;
    }

    float palettePosition = weightedPosition / max(weightTotal, 0.0001);
    vec3 meshColor = vec3(palettePosition);
    if (u_colorCount > 0.5) {
      meshColor = fillMeshPalette__EFFECT_INDEX__(palettePosition);
    }

    color.rgb = meshColor;
    color.a = 1.0;
  }
`;

export const mesh = defineWebGLEffect({
  animated: 'always',
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  glsl: SHADER,
  helpers: (index) =>
    `${valueNoiseHelpers('mesh', index)}${paletteHelpers('fillMesh', index)}`,
  stringOptions: {
    colors: 'palette',
  },
});
