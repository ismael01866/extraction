import { POINTER_TRAIL_POINT_COUNT, SAMPLED_TRAIL_POINT_COUNT } from '../shared/constants';
import type { ResolvedEffect } from '../shared/types';
import { uniformName } from '../shared/utils';

type ComposedEffect = {
  call: string;
  colorBody: string;
  declarations: string[];
  helpers: string;
  shaderFunction: string;
  uniforms: ComposedProgram['uniforms'];
};

type ComposedProgram = {
  vertex: string;
  fragment: string;
  uniforms: Record<string, { value: number }>;
};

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

const FRAGMENT_HEADER = /* glsl */ `
  precision highp float;
  uniform sampler2D t_map;
  uniform sampler2D u_pixelGrid;
  uniform sampler2D u_flowGrid;
  uniform sampler2D u_shatterGrid;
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
  uniform float u_mediaKind;
`;

const FRAGMENT_VARYING = /* glsl */ `
  varying vec2 v_uv;
`;

const FRAGMENT_MAIN_PREFIX = /* glsl */ `
  void main() {
    vec2 uv = (v_uv - 0.5) * u_uvScale + 0.5;
    vec2 pointer = (u_mouse - u_origin) / u_size + 0.5;
    vec2 size = u_size;
`;

const FRAGMENT_MAIN_SUFFIX = /* glsl */ `
    vec2 point = (v_uv - 0.5) * u_size;
    vec2 bounds = u_size * 0.5 - u_radius;
    vec2 cornerDistance = abs(point) - bounds;
    float outsideDistance = length(max(cornerDistance, 0.0));
    float insideDistance = min(max(cornerDistance.x, cornerDistance.y), 0.0);
    if (outsideDistance + insideDistance > u_radius) discard;

    vec4 color = texture2D(t_map, uv);
`;

const FRAGMENT_OUTPUT = /* glsl */ `
    gl_FragColor = vec4(color.rgb, color.a * u_opacity);
  }
`;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceUniformReferences(source: string, name: string, uniform: string) {
  const uniformPattern = new RegExp(`\\bu_${escapeRegExp(name)}\\b`, 'g');
  return source.replace(uniformPattern, uniform);
}

function createEffectFunction(index: number, body: string) {
  return `vec2 fx${index}(vec2 uv, vec2 pointer, vec2 size, float time, float presence) {\n${body}\n}`;
}

function createEffectCall(index: number) {
  return `uv = fx${index}(uv, pointer, size, u_time, u_presence);`;
}

function composeEffect(effect: ResolvedEffect, index: number): ComposedEffect {
  const declarations: string[] = [];
  const uniforms: ComposedEffect['uniforms'] = {};
  let body = effect.definition.glsl;
  let colorBody = effect.definition.color ?? '';
  let helpers = effect.definition.helpers?.(index, effect.definition.defaults) ?? '';

  Object.keys(effect.options).forEach((name) => {
    const uniform = uniformName(index, name);
    body = replaceUniformReferences(body, name, uniform);
    colorBody = replaceUniformReferences(colorBody, name, uniform);
    helpers = replaceUniformReferences(helpers, name, uniform);
    declarations.push(`uniform float ${uniform};`);
    uniforms[uniform] = { value: effect.options[name] };
  });

  helpers = helpers.replace(/__EFFECT_INDEX__/g, String(index));
  colorBody = colorBody.replace(/__EFFECT_INDEX__/g, String(index));

  return {
    declarations,
    helpers,
    shaderFunction: createEffectFunction(index, body),
    call: createEffectCall(index),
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
  return /* glsl */ `${FRAGMENT_HEADER}
  ${declarations}
  ${FRAGMENT_VARYING}
  ${functions}
  ${FRAGMENT_MAIN_PREFIX}
  ${calls}
  ${FRAGMENT_MAIN_SUFFIX}
  ${colorCalls}
  ${FRAGMENT_OUTPUT}`;
}

export function composeProgram(effects: ResolvedEffect[]): ComposedProgram {
  const uniforms: ComposedProgram['uniforms'] = {};
  const composedEffects = effects.map(composeEffect);

  const declarations = composedEffects.flatMap((effect) => effect.declarations).join('\n');
  const functions = composedEffects
    .flatMap((effect) => [effect.helpers, effect.shaderFunction])
    .filter(Boolean)
    .join('\n');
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
