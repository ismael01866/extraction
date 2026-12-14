import { describe, expect, it } from 'vitest';

import type { WebGlEffectConfig } from '../web-gl.types';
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
    expect(program.fragment).toContain('exp(-2.0 * pow(normalizedDistance / softness, 2.0))');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(4);
    expect(program.uniforms.u_fx0_radius.value).toBe(420);
    expect(program.uniforms.u_fx0_softness.value).toBe(1);
  });

  it('composes lens with magnification and a smooth falloff', () => {
    const effects = resolveEffects([{ type: 'cursor-lens', magnification: 2 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_magnification;');
    expect(program.fragment).toContain('-2.0 * normalizedDistance * normalizedDistance');
    expect(program.uniforms.u_fx0_magnification.value).toBe(2);
  });

  it('composes pixel displacement from its motion grid', () => {
    const effects = resolveEffects([{ type: 'cursor-pixel' }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform sampler2D u_pixelGrid;');
    expect(program.fragment).toContain('texture2D(u_pixelGrid, gridUv).rg');
    expect(program.fragment).not.toContain('u_sampledTrail[i]');
  });

  it('composes background dither with palette helpers', () => {
    const config: WebGlEffectConfig = {
      type: 'bg-dither',
      colors: ['#123456', '#abcdef'],
      bg: '#010203',
      pixel: 6,
    };
    const effects = resolveEffects([config]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('bgDitherPalette0');
    expect(program.fragment).toContain('uniform float u_mediaKind;');
    expect(program.fragment).toContain('uniform float u_fx0_pixel;');
    expect(program.fragment).not.toContain('u_fx0_speed');
    expect(program.fragment).not.toContain('u_time *');
    expect(program.uniforms.u_fx0_colorCount.value).toBe(2);
    expect(program.uniforms.u_fx0_color0.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_color1.value).toBe(0xabcdef);
    expect(program.uniforms.u_fx0_pixel.value).toBe(6);
    expect(program.uniforms.u_fx0_bg.value).toBe(0x010203);
    expect(program.uniforms.u_fx0_bgOpacity.value).toBe(1);
    expect(program.fragment).toContain('float backgroundWeight = (1.0 - ditheredLuminance) * amount');
    expect(program.fragment).toContain('clamp(u_fx0_bgOpacity, 0.0, 1.0)');
  });

  it('resolves background dither bg and bgOpacity options', () => {
    const effects = resolveEffects([
      { type: 'bg-dither', bg: '#123456', bgOpacity: 0.25 },
    ]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_bg.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_bgOpacity.value).toBe(0.25);
  });

  it('uses source colors by default when a colors palette is omitted', () => {
    const effects = resolveEffects([{ type: 'bg-dither', bg: '#010203' }]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(-1);
    expect(program.fragment).toContain('if (u_fx0_colorCount < 0.0)');
  });

  it('composes background dither with source colors', () => {
    const effects = resolveEffects([{ type: 'bg-dither', colors: 'source' }]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(-1);
    expect(program.fragment).toContain('if (u_fx0_colorCount < 0.0)');
  });

  it('composes ripple splats from the pointer history', () => {
    const effects = resolveEffects([{ type: 'cursor-ripple', decay: 4 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_pointerTrail[8];');
    expect(program.fragment).toContain('vec4 point = u_pointerTrail[i];');
    expect(program.fragment).toContain('float distanceToPointer = sqrt(distanceSquared);');
    expect(program.fragment).toContain(
      'float decayExponent = log2(clamp(u_fx0_decay, 0.0001, 1.0)) * 60.0;',
    );
    expect(program.fragment).toContain('float displacement = u_fx0_strength * 12.0 * brush;');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(1);
    expect(program.uniforms.u_fx0_decay.value).toBe(4);
  });

  it('resolves the dither color to its packed color uniform', () => {
    const effects = resolveEffects([{ type: 'cursor-dither', color: '#123456', inversion: 0.5 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_sampledTrail[12];');
    expect(program.fragment).toContain('float ageFade = exp2(decayExponent * max(point.z, 0.0));');
    expect(program.uniforms.u_fx0_color.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_inversion.value).toBe(0.5);
  });
});
