import { describe, expect, it } from 'vitest';

import type { WebGLEffectConfig } from '../../web-gl.types';
import { composeProgram } from './compose';
import { resolveEffects } from '../shared/utils';

describe('composeProgram', () => {
  it('composes chromatic color sampling with namespaced uniforms', () => {
    const effects = resolveEffects([{ type: 'cursor-chromatic', strength: 0.25 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_strength;');
    expect(program.fragment).toContain('color.r +=');
    expect(program.fragment).toContain('radialVector / max(distanceToPointer, 0.001)');
    expect(program.fragment).toContain('(u_fx0_strength * falloff)');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(4);
    expect(program.uniforms.u_fx0_strength.value).toBe(0.25);
  });

  it('composes chromatic with a smooth falloff', () => {
    const effects = resolveEffects([{ type: 'cursor-chromatic', radiusPx: 420 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_softness;');
    expect(program.fragment).toContain('exp(-2.0 * pow(normalizedDistance / softness, 2.0))');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(4);
    expect(program.uniforms.u_fx0_radiusPx.value).toBe(420);
    expect(program.uniforms.u_fx0_softness.value).toBe(1);
    expect(program.uniforms.u_fx0_strength.value).toBe(4);
  });

  it('composes lens with magnification, shared falloff, and edge handling', () => {
    const effects = resolveEffects([
      { type: 'cursor-lens', edges: 'mirror', magnification: 2, softness: 1.5 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_magnification;');
    expect(program.fragment).toContain('u_fx0_softness * 1.5');
    expect(program.fragment).toContain('exp(-2.0 * pow(normalizedDistance / softness, 2.0))');
    expect(program.fragment).toContain('return 1.0 - abs(mod(distortedUv, 2.0) - 1.0);');
    expect(program.uniforms.u_fx0_magnification.value).toBe(2);
    expect(program.uniforms.u_fx0_softness.value).toBe(1.5);
    expect(program.uniforms.u_fx0_edges.value).toBe(2);
  });

  it('composes pixel displacement from its motion grid', () => {
    const effects = resolveEffects([
      { type: 'cursor-pixel', edges: 'mirror', gridSize: 18, influenceRadius: 20 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform sampler2D u_pixelGrid;');
    expect(program.fragment).toContain('texture2D(u_pixelGrid, gridUv).rg');
    expect(program.fragment).toContain('uniform float u_fx0_gridSize;');
    expect(program.fragment).toContain('return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);');
    expect(program.fragment).not.toContain('u_sampledTrail[i]');
    expect(program.uniforms.u_fx0_gridSize.value).toBe(18);
    expect(program.uniforms.u_fx0_edges.value).toBe(2);
    expect(effects[0]?.options.influenceRadius).toBe(20);
  });

  it('composes dither with a complete configurable palette', () => {
    const config: WebGLEffectConfig = {
      type: 'filter-dither',
      colors: ['#123456', '#abcdef'],
      pixelSize: 6,
    };
    const effects = resolveEffects([config]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('ditherPalette0');
    expect(program.fragment).toContain('ditherThreshold0(cell, matrixSize)');
    expect(program.fragment).toContain('uniform float u_mediaKind;');
    expect(program.fragment).toContain('uniform float u_fx0_pixelSize;');
    expect(program.fragment).not.toContain('u_fx0_speed');
    expect(program.fragment).not.toContain('u_time *');
    expect(program.uniforms.u_fx0_colorCount.value).toBe(2);
    expect(program.uniforms.u_fx0_color0.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_color1.value).toBe(0xabcdef);
    expect(program.uniforms.u_fx0_pixelSize.value).toBe(6);
    expect(program.uniforms).not.toHaveProperty('u_fx0_bg');
    expect(program.uniforms).not.toHaveProperty('u_fx0_bgOpacity');
  });

  it('composes a flowing gradient fill with configurable colors', () => {
    const effects = resolveEffects([
      {
        type: 'fill-flow',
        colors: ['#123456', '#abcdef'],
        speed: 2,
        distortion: 1.25,
        scale: 1.5,
        seed: 7,
      },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('fillFlowNoise0');
    expect(program.fragment).toContain('u_mediaKind > 0.5');
    expect(program.fragment).toContain('fillFlowPalette0');
    expect(program.uniforms.u_fx0_colorCount.value).toBe(2);
    expect(program.uniforms.u_fx0_color0.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_color1.value).toBe(0xabcdef);
    expect(program.uniforms.u_fx0_speed.value).toBe(2);
    expect(program.uniforms.u_fx0_distortion.value).toBe(1.25);
    expect(program.uniforms.u_fx0_scale.value).toBe(1.5);
    expect(program.uniforms.u_fx0_seed.value).toBe(7);
  });

  it('lets cursor liquid distort a flowing gradient', () => {
    const effects = resolveEffects([{ type: 'fill-flow' }, { type: 'cursor-liquid' }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uv = fx1(uv, pointer, size, u_time, u_presence);');
    expect(program.fragment).toContain('(uv - 0.5) * vec2(size.x / max(size.y, 1.0), 1.0)');
  });

  it('uses a grayscale gradient when no flowing-gradient palette is provided', () => {
    const effects = resolveEffects([{ type: 'fill-flow' }]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(-1);
    expect(program.fragment).toContain('vec3 gradientColor = vec3(palettePosition);');
  });

  it('composes background chromatic angle in degrees', () => {
    const effects = resolveEffects([{ type: 'bg-chromatic', angle: 90 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_angle;');
    expect(program.fragment).toContain('float angle = radians(u_fx0_angle);');
    expect(program.uniforms.u_fx0_angle.value).toBe(90);
  });

  it('composes classic filter halftone angle, frequency, and contrast', () => {
    const effects = resolveEffects([
      {
        type: 'filter-halftone',
        angle: 46,
        dotFrequency: 102,
        contrast: 1.5,
        strength: 0.75,
      },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_angle;');
    expect(program.fragment).toContain('uniform float u_fx0_contrast;');
    expect(program.fragment).toContain('uniform float u_fx0_dotFrequency;');
    expect(program.fragment).toContain('float halftoneDot0');
    expect(program.fragment).not.toContain('u_fx0_style');
    expect(program.fragment).not.toContain('u_fx0_cyanColor');
    expect(program.uniforms.u_fx0_angle.value).toBe(46);
    expect(program.uniforms.u_fx0_contrast.value).toBe(1.5);
    expect(program.uniforms.u_fx0_dotFrequency.value).toBe(102);
    expect(program.uniforms.u_fx0_strength.value).toBe(0.75);
  });

  it('composes cursor halftone angle and contrast', () => {
    const effects = resolveEffects([
      { type: 'cursor-halftone', angle: 45, contrast: 1.5, strength: 0.75 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_angle;');
    expect(program.fragment).toContain('uniform float u_fx0_contrast;');
    expect(program.fragment).toContain('float halftoneAngle = u_fx0_angle;');
    expect(program.fragment).toContain('float halftoneContrast = u_fx0_contrast;');
    expect(program.uniforms.u_fx0_angle.value).toBe(45);
    expect(program.uniforms.u_fx0_contrast.value).toBe(1.5);
    expect(program.uniforms.u_fx0_strength.value).toBe(0.75);
  });

  it('composes cursor liquid motion and edge mode', () => {
    const effects = resolveEffects([{ type: 'cursor-liquid', edges: 'mirror' }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('trailDirection = segment / segmentLength;');
    expect(program.fragment).toContain('float alignment = dot(direction, trailDirection);');
    expect(program.fragment).toContain('return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);');
    expect(program.uniforms.u_fx0_edges.value).toBe(2);
    expect(program.uniforms.u_fx0_decay.value).toBe(0.9);
    expect(program.uniforms.u_fx0_trailExpansion.value).toBe(10);
    expect(program.uniforms.u_fx0_radiusPercent.value).toBe(100);
    expect(program.uniforms.u_fx0_strength.value).toBe(1);
  });

  it('composes filter glitch angle', () => {
    const effects = resolveEffects([
      { type: 'filter-glitch', angle: 45, mirrorChance: 0.75, bandSize: 40, shift: 6, strength: 10 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_angle;');
    expect(program.fragment).toContain('float angle = radians(u_fx0_angle);');
    expect(program.fragment).toContain('floor(rotatedPosition.y / max(u_fx0_bandSize, 1.0))');
    expect(program.fragment).not.toContain('rotatedPosition.x * 0.6');
    expect(program.fragment).toContain('mix(uv.x, 1.0 - uv.x, mirror)');
    expect(program.fragment).toContain('u_fx0_shift * burst * u_uvScale');
    expect(program.uniforms.u_fx0_angle.value).toBe(45);
    expect(program.uniforms.u_fx0_mirrorChance.value).toBe(0.75);
    expect(program.uniforms.u_fx0_shift.value).toBe(6);
    expect(program.uniforms.u_fx0_strength.value).toBe(10);
  });

  it('composes cursor glitch angle and independent color shift', () => {
    const effects = resolveEffects([
      { type: 'cursor-glitch', angle: 329, shift: 5, strength: 10 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_angle;');
    expect(program.fragment).toContain('floor(rotatedPosition.y / max(u_fx0_bandSize, 1.0))');
    expect(program.fragment).toContain('float angle = radians(u_fx0_angle);');
    expect(program.fragment).toContain('u_fx0_shift * burst * amount * u_uvScale');
    expect(program.fragment).not.toContain('u_fx0_strength * burst * amount / max(size.x, 1.0)');
    expect(program.uniforms.u_fx0_angle.value).toBe(329);
    expect(program.uniforms.u_fx0_shift.value).toBe(5);
    expect(program.uniforms.u_fx0_strength.value).toBe(10);
  });

  it('composes an animated background wave', () => {
    const effects = resolveEffects([
      {
        type: 'distortion-wave',
        angle: 45,
        waveFrequency: 5,
        strength: 0.6,
        waveform: 'triangle',
      },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform float u_fx0_waveFrequency;');
    expect(program.fragment).toContain('dot(position, direction) / max(2.0 * extent, 1.0)');
    expect(program.fragment).toContain('- time * u_fx0_speed');
    expect(program.fragment).toContain('1.0 - 4.0 * abs(normalizedPhase - 0.5)');
    expect(program.uniforms.u_fx0_waveform.value).toBe(1);
    expect(program.uniforms.u_fx0_angle.value).toBe(45);
    expect(program.uniforms.u_fx0_waveFrequency.value).toBe(5);
    expect(program.uniforms.u_fx0_strength.value).toBe(0.6);
  });

  it('resolves semantic effect option names', () => {
    const effects = resolveEffects([
      { type: 'cursor-dither', motionForce: 0.75, pixelSize: 10, radiusPx: 80 },
      { type: 'cursor-liquid', trailExpansion: 12, radiusPercent: 120 },
      { type: 'filter-dither', quantizationLevels: 6, matrixSize: 2, pixelSize: 4 },
      { type: 'filter-glitch', bandSize: 24, mirrorChance: 0.6 },
      { type: 'filter-halftone', dotFrequency: 120 },
      { type: 'distortion-wave', waveFrequency: 3 },
    ]);

    expect(effects[0]?.options).toMatchObject({
      motionForce: 0.75,
      pixelSize: 10,
      radiusPx: 80,
    });
    expect(effects[1]?.options).toMatchObject({
      radiusPercent: 120,
      trailExpansion: 12,
    });
    expect(effects[2]?.options).toMatchObject({
      quantizationLevels: 6,
      matrixSize: 2,
      pixelSize: 4,
    });
    expect(effects[3]?.options).toMatchObject({
      bandSize: 24,
      mirrorChance: 0.6,
    });
    expect(effects[4]?.options.dotFrequency).toBe(120);
    expect(effects[5]?.options.waveFrequency).toBe(3);
  });

  it('uses sine by default and maps waveform names to shader values', () => {
    const defaultWave = composeProgram(resolveEffects([{ type: 'distortion-wave' }]));

    expect(defaultWave.uniforms.u_fx0_waveform.value).toBe(0);
    expect(defaultWave.uniforms.u_fx0_strength.value).toBe(0.3);

    const waveformValues = [
      ['sine', 0],
      ['triangle', 1],
      ['square', 2],
      ['sawtooth', 3],
      ['bounce', 4],
    ] as const;
    waveformValues.forEach(([waveform, value]) => {
      const program = composeProgram(
        resolveEffects([{ type: 'distortion-wave', waveform }]),
      );
      expect(program.uniforms.u_fx0_waveform.value).toBe(value);
    });
  });

  it('resolves dither palettes without a separate background color', () => {
    const effects = resolveEffects([
      { type: 'filter-dither', colors: ['#123456', '#abcdef', '#fedcba'] },
    ]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(3);
    expect(program.uniforms.u_fx0_color0.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_color1.value).toBe(0xabcdef);
    expect(program.uniforms.u_fx0_color2.value).toBe(0xfedcba);
  });

  it('uses source colors by default when a colors palette is omitted', () => {
    const effects = resolveEffects([{ type: 'filter-dither' }]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(-1);
    expect(program.fragment).toContain('if (u_fx0_colorCount < 0.0)');
  });

  it('composes background dither with source colors', () => {
    const effects = resolveEffects([{ type: 'filter-dither', colors: 'source' }]);
    const program = composeProgram(effects);

    expect(program.uniforms.u_fx0_colorCount.value).toBe(-1);
    expect(program.fragment).toContain('if (u_fx0_colorCount < 0.0)');
  });

  it('composes ripple splats from the pointer history', () => {
    const effects = resolveEffects([
      { type: 'cursor-ripple', decay: 0.8, edges: 'mirror', thickness: 24 },
    ]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_pointerTrail[8];');
    expect(program.fragment).toContain('vec4 point = u_pointerTrail[i];');
    expect(program.fragment).toContain('float distanceToPointer = sqrt(distanceSquared);');
    expect(program.fragment).toContain(
      'float decayExponent = log2(clamp(u_fx0_decay, 0.0001, 1.0)) * 60.0;',
    );
    expect(program.fragment).toContain('float ringWidth = clamp((u_fx0_thickness * 0.5) / splatRadius, 0.08, 0.9);');
    expect(program.fragment).toContain('float ring = pow(ringProfile, 1.0 / softness);');
    expect(program.fragment).toContain('return 1.0 - abs(mod(displacedUv, 2.0) - 1.0);');
    expect(program.fragment).toContain('float displacement = u_fx0_strength * 12.0 * brush;');
    expect(program.fragment.match(/texture2D\(t_map/g)).toHaveLength(1);
    expect(program.uniforms.u_fx0_decay.value).toBe(0.8);
    expect(program.uniforms.u_fx0_edges.value).toBe(2);
    expect(program.uniforms.u_fx0_thickness.value).toBe(24);

    const defaults = composeProgram(resolveEffects([{ type: 'cursor-ripple' }]));
    expect(defaults.uniforms.u_fx0_softness.value).toBe(1);
    expect(defaults.uniforms.u_fx0_thickness.value).toBe(20);
  });

  it('resolves the dither color to its packed color uniform', () => {
    const effects = resolveEffects([{ type: 'cursor-dither', color: '#123456', inversion: 0.5 }]);
    const program = composeProgram(effects);

    expect(program.fragment).toContain('uniform vec4 u_sampledTrail[12];');
    expect(program.fragment).toContain('float radius = max(u_fx0_radiusPx * radiusScale, 1.0);');
    expect(program.fragment).toContain('float ageFade = exp2(decayExponent * max(point.z, 0.0));');
    expect(program.fragment).toContain('ditherThreshold0(patternCoord, 4.0)');
    expect(program.fragment).toContain('float hasMotion = step(0.001, speed);');
    expect(program.fragment).toContain('step(threshold, speed) * hasMotion');
    expect(program.fragment).toContain('coverage * clamp(u_fx0_strength, 0.0, 1.0)');
    expect(program.uniforms.u_fx0_color.value).toBe(0x123456);
    expect(program.uniforms.u_fx0_inversion.value).toBe(0.5);
    expect(program.uniforms.u_fx0_strength.value).toBe(1);
  });
});
