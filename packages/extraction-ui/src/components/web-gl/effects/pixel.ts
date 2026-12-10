import { SAMPLED_TRAIL_LIFETIME, SAMPLED_TRAIL_POINT_COUNT } from '../engine/engine.constants';
import { defineWebGlEffect } from './define-effect';

const PIXEL_TRAIL_SEGMENT_COUNT = Math.min(SAMPLED_TRAIL_POINT_COUNT - 1, 7);

const DEFAULTS = {
  radiusCells: 15,
  radius: 3,
  strength: 2,
  trail: 1,
} as const;

const SHADER_GRID = /* glsl */ `
  float radiusCells = max(u_radiusCells, 1.0);
  float radius = max(u_radius, 0.001);
  float trailDecay = log2(clamp(u_trail, 0.0001, 1.0)) * 60.0;

  float gridRows = max(
    floor(radiusCells * size.y / max(size.x, 1.0) + 0.5),
    1.0
  );

  vec2 gridResolution = vec2(radiusCells, gridRows);
  vec2 gridUv = (floor(v_uv * gridResolution) + 0.5) / gridResolution;
  vec2 cellSize = size / gridResolution;

  float radiusPixels = radius * min(cellSize.x, cellSize.y);
  float radiusPixelsSquared = radiusPixels * radiusPixels;

  vec2 displacement = vec2(0.0);
`;

const SHADER_TRAIL = /* glsl */ `
  for (int pointIndex = 0; pointIndex < ${PIXEL_TRAIL_SEGMENT_COUNT}; pointIndex++) {
    vec4 trailPoint = u_sampledTrail[pointIndex];

    if (pointIndex < ${SAMPLED_TRAIL_POINT_COUNT - 1} && trailPoint.w > 0.5) {
      vec4 olderPoint = u_sampledTrail[pointIndex + 1];

      if (olderPoint.w > 0.5 && trailPoint.z <= ${SAMPLED_TRAIL_LIFETIME}) {
        vec2 trailPointer = (trailPoint.xy - u_origin) / size + 0.5;
        vec2 olderPointer = (olderPoint.xy - u_origin) / size + 0.5;

        vec2 movement = trailPointer - olderPointer;
        vec2 pixelDistance = (gridUv - trailPointer) * size;

        float falloff = max(
          0.0,
          1.0 - dot(pixelDistance, pixelDistance) / radiusPixelsSquared
        );

        float trailFade = exp2(trailDecay * max(trailPoint.z, 0.0));

        displacement += movement * falloff * trailFade;
      }
    }
  }
`;

const SHADER = /* glsl */ `
  ${SHADER_GRID}
  ${SHADER_TRAIL}

  return clamp(uv - displacement * u_strength, 0.0, 1.0);
`;

export const pixel = defineWebGlEffect({
  usesSampledTrail: true,
  defaults: DEFAULTS,
  glsl: SHADER,
});
