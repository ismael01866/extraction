import { POINTER_TRAIL_POINT_COUNT, SAMPLED_TRAIL_POINT_COUNT } from './engine.constants';
import type { ComposedProgram, ResolvedEffect } from './engine.types';
import { uniformName } from './engine.utils';

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  varying vec2 v_uv;

  void main() {
    v_uv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function composeEffect(effect: ResolvedEffect, index: number) {
  const declarations: string[] = [];
  const uniforms: Record<string, { value: number }> = {};
  let body = effect.definition.glsl;
  let colorBody = effect.definition.color ?? '';

  Object.keys(effect.definition.defaults).forEach((name) => {
    const uniform = uniformName(index, name);
    const uniformPattern = new RegExp(`\\bu_${name}\\b`, 'g');
    body = body.replace(uniformPattern, uniform);
    colorBody = colorBody.replace(uniformPattern, uniform);
    declarations.push(`uniform float ${uniform};`);
    uniforms[uniform] = { value: effect.options[name] };
  });

  return {
    declarations,
    shaderFunction: `vec2 fx${index}(vec2 uv, vec2 pointer, vec2 size, float time, float presence) {\n${body}\n}`,
    call: `uv = fx${index}(uv, pointer, size, u_time, u_presence);`,
    colorBody,
    uniforms,
  };
}

function createFragmentShader(
  declarations: string,
  functions: string,
  calls: string,
  colorCalls: string,
) {
  return /* glsl */ `
    precision highp float;
    uniform sampler2D t_map;
    uniform sampler2D u_pixelGrid;
    uniform vec2 u_mouse;
    uniform vec2 u_cursor;
    uniform vec2 u_origin;
    uniform vec2 u_size;
    uniform vec2 u_uvScale;
    uniform vec4 u_pointerTrail[${POINTER_TRAIL_POINT_COUNT}];
    uniform vec4 u_sampledTrail[${SAMPLED_TRAIL_POINT_COUNT}];
    uniform float u_time;
    uniform float u_presence;
    uniform float u_opacity;
    uniform float u_radius;
    ${declarations}

    varying vec2 v_uv;
    ${functions}

    void main() {
      vec2 uv = (v_uv - 0.5) * u_uvScale + 0.5;
      vec2 pointer = (u_mouse - u_origin) / u_size + 0.5;
      vec2 size = u_size;
      ${calls}

      vec2 point = (v_uv - 0.5) * u_size;
      vec2 bounds = u_size * 0.5 - u_radius;
      vec2 cornerDistance = abs(point) - bounds;
      float outsideDistance = length(max(cornerDistance, 0.0));
      float insideDistance = min(max(cornerDistance.x, cornerDistance.y), 0.0);
      if (outsideDistance + insideDistance > u_radius) discard;

      vec4 color = texture2D(t_map, uv);
      ${colorCalls}
      gl_FragColor = vec4(color.rgb, color.a * u_opacity);
    }
  `;
}

export function composeProgram(effects: ResolvedEffect[]): ComposedProgram {
  const uniforms: ComposedProgram['uniforms'] = {};
  const composedEffects = effects.map(composeEffect);

  const declarations = composedEffects.flatMap((effect) => effect.declarations).join('\n');
  const functions = composedEffects.map((effect) => effect.shaderFunction).join('\n');
  const calls = composedEffects.map((effect) => effect.call).join('\n');
  const colorCalls = composedEffects
    .filter((effect) => effect.colorBody)
    .map((effect) => `{\n${effect.colorBody}\n}`)
    .join('\n');

  composedEffects.forEach((effect) => Object.assign(uniforms, effect.uniforms));

  return {
    vertex: VERTEX_SHADER,
    fragment: createFragmentShader(declarations, functions, calls, colorCalls),
    uniforms,
  };
}
