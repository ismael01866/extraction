import { SAMPLED_TRAIL_LIFETIME, SAMPLED_TRAIL_POINT_COUNT } from '../../engine/shared/constants';
import { defineWebGLEffect } from '../define-effect';
import { createDitherThresholdHelper } from '../shared/dither-pattern';

const DEFAULTS = {
  color: -1,
  decay: 0.9,
  motionForce: 0.5,
  inversion: 1,
  pixelSize: 10,
  radiusPx: 50,
  strength: 1,
} as const;

const toGlslFloat = (value: number): string =>
  Number.isInteger(value) ? `${value}.0` : String(value);

const TRAIL_LIFETIME = toGlslFloat(SAMPLED_TRAIL_LIFETIME);
const TRAIL_SEGMENT_COUNT = SAMPLED_TRAIL_POINT_COUNT - 1;

const SHADER_GRID = /* glsl */ `
  float cellSize = max(u_pixelSize, 1.0);
  vec2 cellCount = max(size / cellSize, vec2(1.0));
  vec2 cellUv = (floor(v_uv * cellCount) + 0.5) / cellCount;
  vec2 fragmentPixel = cellUv * size;
`;

const SHADER_VELOCITY = /* glsl */ `
  vec2 ditherVelocity = vec2(0.0);

  const float radiusScale = 0.5;
  float radius = max(u_radiusPx * radiusScale, 1.0);
  float radiusSquared = radius * radius;
  float decayExponent = log2(clamp(u_decay, 0.0001, 1.0)) * 50.0;

  for (int i = 0; i < ${TRAIL_SEGMENT_COUNT}; i++) {
    vec4 point = u_sampledTrail[i];
    vec4 previousPoint = u_sampledTrail[i + 1];

    if (
      point.w < 0.5 ||
      previousPoint.w < 0.5 ||
      point.z > ${TRAIL_LIFETIME} ||
      previousPoint.z > ${TRAIL_LIFETIME}
    ) continue;

    vec2 pointer = (point.xy - u_origin) / size + 0.5;
    vec2 previousPointer = (previousPoint.xy - u_origin) / size + 0.5;

    vec2 segment = (pointer - previousPointer) * size;
    vec2 delta = fragmentPixel - previousPointer * size;

    float segmentLength = max(dot(segment, segment), 1e-4);
    float segmentPosition = clamp(dot(delta, segment) / segmentLength, 0.0, 1.0);

    vec2 distanceVector = delta - segment * segmentPosition;

    float influence = exp(-dot(distanceVector, distanceVector) / radiusSquared);
    float ageFade = exp2(decayExponent * max(point.z, 0.0));

    ditherVelocity += segment * influence * ageFade * u_motionForce;
  }
`;

const SHADER_DITHER = /* glsl */ `
  float speed = clamp(length(ditherVelocity) * 0.0206, 0.0, 1.0);

  vec2 patternCoord = floor(v_uv * cellCount * 4.0);
  float threshold = ditherThreshold__EFFECT_INDEX__(patternCoord, 4.0);
  float hasMotion = step(0.001, speed);
  float coverage = step(threshold, speed) * hasMotion;

  float luminance = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 finalDotColor = vec3(1.0 - step(0.5, luminance));

  if (u_color >= 0.0) {
    vec3 dotColor = vec3(
      floor(u_color / 65536.0),
      floor(mod(u_color / 256.0, 256.0)),
      mod(u_color, 256.0)
    ) / 255.0;
    float inversionFactor = clamp(u_inversion, 0.0, 1.0) * luminance * color.a;
    finalDotColor = mix(dotColor, 1.0 - dotColor, inversionFactor);
  }

  float amount = coverage * clamp(u_strength, 0.0, 1.0);
  color.rgb = mix(color.rgb, finalDotColor, amount);
`;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  ${SHADER_GRID}
  ${SHADER_VELOCITY}
  ${SHADER_DITHER}
`;

export const dither = defineWebGLEffect({
  usesSampledTrail: true,
  glsl: SHADER,
  color: SHADER_COLOR,
  helpers: createDitherThresholdHelper,
  defaults: DEFAULTS,
  stringOptions: {
    color: 'hex',
  },
});
