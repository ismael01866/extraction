import { defineWebGLEffect } from '../define-effect';
import { paletteHelpers } from '../shared/palette';

const DEFAULTS = {
  decay: 0.9,
  radiusPx: 50,
  strength: 1,
  trailSpread: 2,
} as const;

const FLOW_GRID_SIZE = 128;

const SHADER = /* glsl */ `
  return uv;
`;

const SHADER_COLOR = /* glsl */ `
  float texel = 1.0 / ${FLOW_GRID_SIZE.toFixed(1)};
  vec4 flowField = texture2D(u_flowGrid, v_uv) * 2.0;
  flowField += texture2D(u_flowGrid, v_uv + vec2(texel, 0.0));
  flowField += texture2D(u_flowGrid, v_uv + vec2(0.0, texel));
  flowField += texture2D(u_flowGrid, v_uv - vec2(texel, 0.0));
  flowField += texture2D(u_flowGrid, v_uv - vec2(0.0, texel));
  flowField /= 6.0;

  vec2 flowDirection = flowField.rg;
  float flowSpeed = length(flowDirection);
  float density = max(flowField.b, 0.0);
  float densityMask = smoothstep(0.001, 0.015, density);
  float speedMask = smoothstep(0.001, 0.035, flowSpeed);
  float flowAmount = densityMask * speedMask;
  float directionPosition = fract(
    atan(flowDirection.y, flowDirection.x) * 0.15915494 + 0.5
  );
  vec3 flowColor = vec3(1.0);
  if (u_colorCount > 0.5) {
    flowColor = cursorFlowPalette__EFFECT_INDEX__(directionPosition);
  }

  float strength = max(u_strength, 0.0);
  float core = clamp(flowAmount * strength * 0.8, 0.0, 0.9);
  float glow = clamp(flowAmount * strength * 0.22, 0.0, 0.6);
  if (flowAmount > 0.001) {
    color.rgb = mix(color.rgb, flowColor, core);
    color.rgb += flowColor * glow;
  }
`;

export const flow = defineWebGLEffect({
  usesFlowField: true,
  glsl: SHADER,
  color: SHADER_COLOR,
  helpers: (index) => paletteHelpers('cursorFlow', index, true),
  defaults: DEFAULTS,
  stringOptions: {
    colors: 'palette',
  },
});
