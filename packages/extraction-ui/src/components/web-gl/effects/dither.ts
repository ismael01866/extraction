import { SAMPLED_TRAIL_LIFETIME, SAMPLED_TRAIL_POINT_COUNT } from '../engine/engine.constants';
import { defineWebGlEffect } from './define-effect';

const DEFAULTS = {
  pixelSize: 10,
  intensity: 1.03,
  packedColor: 0xffffff,
  inversion: 0.3,
  force: 1.68,
  radius: 0.06,
  decay: 0.9,
} as const;

const SPEED_SCALE = 0.02;

const toGlslFloat = (value: number): string =>
  Number.isInteger(value) ? `${value}.0` : String(value);

const TRAIL_LIFETIME = toGlslFloat(SAMPLED_TRAIL_LIFETIME);
const TRAIL_SEGMENT_COUNT = SAMPLED_TRAIL_POINT_COUNT - 1;

const CELL_COORDINATES = /* glsl */ `
  float cellSize = max(u_pixelSize, 1.0);
  vec2 cellCount = max(size / cellSize, vec2(1.0));
  vec2 cellUv = (floor(v_uv * cellCount) + 0.5) / cellCount;
`;

const TRAIL_VELOCITY = /* glsl */ `
  vec2 ditherVelocity = vec2(0.0);

  float radiusPixels = max(u_radius * min(size.x, size.y), 1.0);
  float radiusSquared = radiusPixels * radiusPixels;
  float decayExponent = log2(clamp(u_decay, 0.0001, 1.0)) * 60.0;
  vec2 fragmentPixel = cellUv * size;

  for (int i = 0; i < ${TRAIL_SEGMENT_COUNT}; ++i) {
    vec4 currentPoint = u_sampledTrail[i];
    vec4 previousPoint = u_sampledTrail[i + 1];

    bool invalidPoint =
      currentPoint.w < 0.5 ||
      previousPoint.w < 0.5 ||
      currentPoint.z > ${TRAIL_LIFETIME} ||
      previousPoint.z > ${TRAIL_LIFETIME};

    if (invalidPoint) continue;

    vec2 currentPixel = ((currentPoint.xy - u_origin) / size + 0.5) * size;
    vec2 previousPixel = ((previousPoint.xy - u_origin) / size + 0.5) * size;

    vec2 segment = currentPixel - previousPixel;
    float segmentLength = max(dot(segment, segment), 1e-4);

    float segmentPosition = clamp(
      dot(fragmentPixel - previousPixel, segment) / segmentLength,
      0.0,
      1.0
    );

    vec2 nearestPixel = previousPixel + segment * segmentPosition;
    vec2 distanceVector = fragmentPixel - nearestPixel;

    float influence = exp(-dot(distanceVector, distanceVector) / radiusSquared);
    float ageFade = exp2(decayExponent * max(currentPoint.z, 0.0));

    ditherVelocity += segment * influence * ageFade * u_force;
  }
`;

const DITHER_PATTERN = /* glsl */ `
  float velocityMagnitude = length(ditherVelocity);

  float speed = clamp(
    velocityMagnitude * u_intensity * ${toGlslFloat(SPEED_SCALE)},
    0.0,
    1.0
  );

  vec2 patternCoord = floor(v_uv * cellCount * 4.0);
  vec2 coarseCoord = floor(patternCoord * 0.5);

  float coarsePattern = fract(
    (coarseCoord.x + coarseCoord.y * coarseCoord.y * 1.5) * 0.5
  );

  float finePattern = fract(
    (patternCoord.x + patternCoord.y * patternCoord.y * 1.5) * 0.5
  );

  float threshold = coarsePattern * 0.25 + finePattern + 0.03125;
  float coverage = step(threshold, speed);

  float colorValue = u_packedColor;

  vec3 dotColor = vec3(
    floor(colorValue / 65536.0),
    floor(mod(colorValue / 256.0, 256.0)),
    mod(colorValue, 256.0)
  ) / 255.0;

  float luminance = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));

  float inversionFactor =
    clamp(u_inversion, 0.0, 1.0) * luminance * color.a;

  vec3 finalDotColor = mix(
    dotColor,
    1.0 - dotColor,
    inversionFactor
  );

  color.rgb = mix(color.rgb, finalDotColor, coverage);
`;

const UV_PASSTHROUGH = /* glsl */ `
  return uv;
`;

const COLOR_PROCESSING = /* glsl */ `
  ${CELL_COORDINATES}
  ${TRAIL_VELOCITY}
  ${DITHER_PATTERN}
`;

export const dither = defineWebGlEffect({
  usesSampledTrail: true,
  glsl: UV_PASSTHROUGH,
  color: COLOR_PROCESSING,
  defaults: DEFAULTS,
});
