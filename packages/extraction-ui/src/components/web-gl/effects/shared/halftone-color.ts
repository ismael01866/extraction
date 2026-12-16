export const HALFTONE_COLOR = /* glsl */ `
  if (amount > 0.001) {
    float cellSize = max(u_pixelSize, 1.0);
    float angle = radians(halftoneAngle);
    float angleCos = cos(angle);
    float angleSin = sin(angle);
    vec2 pixelPosition = (v_uv - 0.5) * size;
    vec2 rotatedPosition = vec2(
      pixelPosition.x * angleCos - pixelPosition.y * angleSin,
      pixelPosition.x * angleSin + pixelPosition.y * angleCos
    );
    vec2 cell = (rotatedPosition + 0.5 * size) / cellSize;
    vec2 cellOffset = fract(cell) - 0.5;
    vec2 pixelOffset = vec2(
      cellOffset.x * angleCos + cellOffset.y * angleSin,
      -cellOffset.x * angleSin + cellOffset.y * angleCos
    ) * cellSize;
    vec2 cellCenterUv = clamp(uv - pixelOffset / size * u_uvScale, 0.0, 1.0);
    vec3 cellColor = texture2D(t_map, cellCenterUv).rgb;
    float luminance = dot(cellColor, vec3(0.2126, 0.7152, 0.0722));
    luminance = clamp((luminance - 0.5) * halftoneContrast + 0.5, 0.0, 1.0);
    float dotRadius = sqrt(1.0 - clamp(luminance, 0.0, 1.0)) * 0.70710678;
    float dotDistance = length(cellOffset);
    float antialias = 0.5 / cellSize;
    float dotCoverage = 1.0 - smoothstep(dotRadius - antialias, dotRadius + antialias, dotDistance);
    color.rgb = mix(color.rgb, vec3(1.0 - dotCoverage), amount);
  }
`;
