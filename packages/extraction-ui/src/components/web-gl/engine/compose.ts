import { effects } from '../effects';
import type { WebGlEffectConfig } from '../web-gl.types';

type EffectDefinition = {
  defaults: Record<string, number>;
  glsl: string;
};

export type ResolvedEffect = {
  id: keyof typeof effects;
  definition: EffectDefinition;
  options: Record<string, number>;
};

export const uniformName = (index: number, option: string) => `u_fx${index}_${option}`;

export function resolveEffects(configs: WebGlEffectConfig[]): ResolvedEffect[] {
  return configs.flatMap((config) => {
    const { type, ...overrides } = config;
    const definition = effects[type] as EffectDefinition;
    const options = Object.fromEntries(
      Object.entries(definition.defaults).map(([name, fallback]) => [
        name,
        typeof overrides[name as keyof typeof overrides] === 'number'
          ? overrides[name as keyof typeof overrides]
          : fallback,
      ]),
    ) as Record<string, number>;

    return [{ id: type, definition, options }];
  });
}

export function composeProgram(chain: ResolvedEffect[]) {
  const uniforms: Record<string, { value: number }> = {};
  const declarations: string[] = [];
  const functions: string[] = [];
  const calls: string[] = [];

  chain.forEach((effect, index) => {
    let body = effect.definition.glsl;

    Object.keys(effect.definition.defaults).forEach((name) => {
      const uniform = uniformName(index, name);
      body = body.replace(new RegExp(`\\bu_${name}\\b`, 'g'), uniform);
      declarations.push(`uniform float ${uniform};`);
      uniforms[uniform] = { value: effect.options[name] };
    });

    functions.push(
      `vec2 fx${index}(vec2 uv, vec2 pointer, vec2 size, float time, float presence) {\n${body}\n}`,
    );
    calls.push(`uv = fx${index}(uv, pointer, size, u_time, u_presence);`);
  });

  const vertex = /* glsl */ `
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

  const fragment = /* glsl */ `
    precision highp float;
    uniform sampler2D t_map;
    uniform vec2 u_mouse;
    uniform vec2 u_origin;
    uniform vec2 u_size;
    uniform vec2 u_uvScale;
    uniform float u_time;
    uniform float u_presence;
    uniform float u_opacity;
    uniform float u_radius;
    ${declarations.join('\n')}
    varying vec2 v_uv;

    ${functions.join('\n')}

    void main() {
      vec2 uv = (v_uv - 0.5) * u_uvScale + 0.5;
      vec2 pointer = (u_mouse - u_origin) / u_size + 0.5;
      vec2 size = u_size;
      ${calls.join('\n')}

      vec2 point = (v_uv - 0.5) * u_size;
      vec2 bounds = u_size * 0.5 - u_radius;
      vec2 cornerDistance = abs(point) - bounds;
      float outsideDistance = length(max(cornerDistance, 0.0));
      float insideDistance = min(max(cornerDistance.x, cornerDistance.y), 0.0);
      if (outsideDistance + insideDistance > u_radius) discard;

      vec4 color = texture2D(t_map, uv);
      gl_FragColor = vec4(color.rgb, color.a * u_opacity);
    }
  `;

  return { vertex, fragment, uniforms };
}
