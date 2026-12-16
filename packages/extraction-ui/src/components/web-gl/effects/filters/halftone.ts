import { defineWebGLEffect } from '../define-effect';

const DEFAULTS = {
  angle: 0,
  contrast: 1,
  dotFrequency: 100,
  strength: 1,
} as const;

const SHADER = /* glsl */ `
  return uv;
`;

const HELPERS = (index: number) => /* glsl */ `
  float halftoneDot${index}(vec2 position, vec2 dimensions, float angleDegrees, float ink) {
    float cellSize = max(min(dimensions.x, dimensions.y) / max(u_dotFrequency, 1.0), 1.0);
    float angle = radians(angleDegrees);
    float angleCos = cos(angle);
    float angleSin = sin(angle);
    vec2 rotatedPosition = vec2(
      position.x * angleCos - position.y * angleSin,
      position.x * angleSin + position.y * angleCos
    );
    vec2 cellOffset = fract(rotatedPosition / cellSize) - 0.5;
    float dotRadius = sqrt(clamp(ink, 0.0, 1.0)) * 0.70710678;
    float antialias = 0.5 / cellSize;
    return 1.0 - smoothstep(
      dotRadius - antialias,
      dotRadius + antialias,
      length(cellOffset)
    );
  }
`;

const SHADER_COLOR = /* glsl */ `
  float amount = clamp(u_strength, 0.0, 1.0);

  if (amount > 0.001) {
    vec2 position = (v_uv - 0.5) * size;
    vec3 source = texture2D(t_map, clamp(uv, 0.0, 1.0)).rgb;
    vec3 adjustedSource = clamp(
      (source - vec3(0.5)) * u_contrast + vec3(0.5),
      0.0,
      1.0
    );
    float luminance = dot(adjustedSource, vec3(0.2126, 0.7152, 0.0722));

    float dotCoverage = halftoneDot__EFFECT_INDEX__(position, size, u_angle, 1.0 - luminance);
    vec3 result = vec3(1.0 - dotCoverage);
    color.rgb = mix(color.rgb, result, amount);
  }
`;

export const halftone = defineWebGLEffect({
  glsl: SHADER,
  color: SHADER_COLOR,
  defaults: DEFAULTS,
  helpers: HELPERS,
});
