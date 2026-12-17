import { defineWebGLEffect } from '../define-effect';

const MAX_SHARD_COUNT = 32;

const DEFAULTS = {
  decay: 0.9,
  edges: 2,
  radiusPx: 100,
  seed: 0,
  refraction: 2,
  shardCount: 16,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  float minDimension = max(min(size.x, size.y), 1.0);
  vec2 position = (v_uv - 0.5) * size / minDimension;
  float nearestDistance = 1e6;
  float secondDistance = 1e6;
  vec4 nearestShard = vec4(0.0);
  vec4 secondShard = vec4(0.0);
  vec2 nearestSite = vec2(0.0);
  vec2 secondSite = vec2(0.0);
  float shardCount = max(floor(u_shardCount + 0.5), 1.0);

  for (int i = 0; i < ${MAX_SHARD_COUNT}; i++) {
    if (float(i) >= shardCount) break;
    float cellU = (float(i) + 0.5) / ${MAX_SHARD_COUNT.toFixed(1)};
    vec4 shard = texture2D(u_shatterGrid, vec2(cellU, 0.5));
    vec2 site = (shard.xy - 0.5) * size / minDimension;
    float distanceToSite = length(position - site);

    if (distanceToSite < nearestDistance) {
      secondDistance = nearestDistance;
      secondShard = nearestShard;
      secondSite = nearestSite;
      nearestDistance = distanceToSite;
      nearestShard = shard;
      nearestSite = site;
    } else if (distanceToSite < secondDistance) {
      secondDistance = distanceToSite;
      secondShard = shard;
      secondSite = site;
    }
  }

  float nearestMovement = length(nearestShard.zw);
  float movementMask = step(1.0 / minDimension, nearestMovement);
  float adjacentMovement = max(nearestMovement, length(secondShard.zw));
  float crackMotion = smoothstep(0.001, 0.01, adjacentMovement);
  float edgeDistance = max(secondDistance - nearestDistance, 0.0) * minDimension * 0.5;
  float crackWidth = 1.0;
  float crack = 1.0 - smoothstep(crackWidth, crackWidth + 1.5, edgeDistance);
  float crackIntensity = crack * crackMotion;

  vec2 displacementUv = nearestShard.zw * minDimension / max(size, vec2(1.0)) * u_uvScale;
  vec2 displacedUv = cursorShatterApplyEdges__EFFECT_INDEX__(uv - displacementUv);
  vec4 displacedColor = texture2D(t_map, displacedUv);
  color.rgb = mix(color.rgb, displacedColor.rgb, movementMask);
  color.a = mix(color.a, displacedColor.a, movementMask);

  vec2 edgeNormal = normalize(secondSite - nearestSite + vec2(0.0001));
  vec2 refractionOffset = edgeNormal * (u_refraction * 0.01);
  vec2 refractedUv = cursorShatterApplyEdges__EFFECT_INDEX__(
    uv - displacementUv + refractionOffset * crackIntensity
  );
  vec3 refractedColor = texture2D(t_map, refractedUv).rgb;
  color.rgb = mix(color.rgb, refractedColor, crackIntensity);
`;

export const shatter = defineWebGLEffect({
  usesShatterField: true,
  glsl: SHADER,
  color: SHADER_COLOR,
  helpers: () => /* glsl */ `
    vec2 cursorShatterApplyEdges__EFFECT_INDEX__(vec2 sampleUv) {
      if (u_edges < 0.5) return clamp(sampleUv, 0.0, 1.0);
      if (u_edges < 1.5) return fract(sampleUv);
      return 1.0 - abs(mod(sampleUv, 2.0) - 1.0);
    }
  `,
  defaults: DEFAULTS,
  stringOptions: {
    edges: {
      values: ['clamp', 'wrap', 'mirror'],
    },
  },
});
