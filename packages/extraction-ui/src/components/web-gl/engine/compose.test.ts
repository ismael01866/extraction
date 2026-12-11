import { describe, expect, it } from 'vitest';

import { composeProgram } from './compose';
import { resolveEffects } from './engine.utils';

describe('composeProgram', () => {
  it('composes chromatic color sampling with namespaced uniforms', () => {
    const effects = resolveEffects([{ type: 'cursor-chromatic', strength: 0.25 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_strength;');
    expect(program.fragment).toContain('color.r +=');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(4);
    expect(program.uniforms.u_fx0_strength.value).toBe(0.25);
  });

  it('composes chromatic with a smooth falloff', () => {
    const effects = resolveEffects([{ type: 'cursor-chromatic', radius: 420 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_softness;');
    expect(program.fragment).toContain(
      'exp(-2.0 * normalizedDistance * normalizedDistance / (softness * softness))',
    );
    expect(program.fragment).not.toContain('lensMask');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(3);
    expect(program.uniforms.u_fx0_radius.value).toBe(420);
    expect(program.uniforms.u_fx0_softness.value).toBe(1.5);
  });

  it('composes lens with magnification and a smooth falloff', () => {
    const effects = resolveEffects([{ type: 'cursor-lens', magnification: 2 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_magnification;');
    expect(program.fragment).toContain(
      'exp(-2.0 * normalizedDistance * normalizedDistance / (softness * softness))',
    );
    expect(program.fragment).not.toContain('lensMask');
    expect(program.uniforms.u_fx0_magnification.value).toBe(2);
  });

  it('composes pixel displacement from its motion grid', () => {
    const effects = resolveEffects([{ type: 'cursor-pixel' }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform sampler2D u_pixelGrid;');
    expect(program.fragment).toContain('texture2D(u_pixelGrid, gridUv).rg');
    expect(program.fragment).not.toContain('u_sampledTrail[i]');
  });

  it('composes ripple splats from the pointer history', () => {
    const effects = resolveEffects([{ type: 'cursor-ripple', decay: 4 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_pointerTrail[8];');
    expect(program.fragment).toContain('vec4 trailPoint = u_pointerTrail[pointIndex];');
    expect(program.fragment).toContain('float age = trailPoint.z;');
    expect(program.fragment).toContain(
      'float decayExponent = log2(clamp(u_fx0_decay, 0.0001, 1.0)) * 60.0;',
    );
    expect(program.fragment).toContain('float displacement = u_fx0_intensity * 12.0 * brush;');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(1);
    expect(program.uniforms.u_fx0_decay.value).toBe(4);
  });

  it('resolves the dither color to its packed color uniform', () => {
    const effects = resolveEffects([{ type: 'cursor-dither', color: '#123456', inversion: 0.5 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_sampledTrail[12];');
    expect(program.fragment).toContain(
      'float trailFade = exp2(trailDecay * max(trailPoint.z, 0.0));',
    );
    expect(program.uniforms.u_fx0_packedColor.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_inversion.value).toBe(0.5);
  });
});
