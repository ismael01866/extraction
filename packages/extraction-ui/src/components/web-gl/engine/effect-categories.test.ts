import { describe, expect, it } from 'vitest';

import { effects } from '../effects';
import { composeProgram } from './compose';
import { resolveEffects } from './engine.utils';

describe('effect categories', () => {
  it('exposes only the two named chromatic effects', () => {
    expect(Object.keys(effects).filter((name) => name.includes('chromatic'))).toEqual([
      'background-chromatic',
      'cursor-chromatic',
    ]);
  });

  it('exposes effects only under their category names', () => {
    expect(Object.keys(effects).every((name) => /^(cursor|background)-/.test(name))).toBe(true);
  });

  it('resolves cursor effect options', () => {
    expect(resolveEffects([{ type: 'cursor-dither', color: '#123456' }])[0].options.color).toBe(
      0x123456,
    );
    expect(resolveEffects([{ type: 'cursor-pixel', trail: 0.5 }])[0].options.decay).toBe(0.5);
    expect(resolveEffects([{ type: 'cursor-ripple', decayRate: 0.5 }])[0].options.decay).toBe(0.5);
  });

  it('switches between automatic dither colors and an explicit color', () => {
    const [automatic, black, custom] = resolveEffects([
      { type: 'cursor-dither' },
      { type: 'cursor-dither', color: '#000' },
      { type: 'cursor-dither', color: '#123456' },
    ]);

    expect(automatic.options.color).toBe(-1);
    expect(black.options.color).toBe(0);
    expect(custom.options.color).toBe(0x123456);
    expect(composeProgram([automatic]).fragment).toContain('u_fx0_color >= 0.0');
  });

  it('composes background glitch with independent slice and color displacement', () => {
    const [glitch] = resolveEffects([
      { type: 'background-glitch', band: 20, pause: 0.4, strength: 12, speed: 0 },
    ]);
    const program = composeProgram([glitch]);

    expect(glitch.definition.animated).toBe('always');
    expect(program.uniforms.u_fx0_band.value).toBe(20);
    expect(program.uniforms.u_fx0_strength.value).toBe(12);
    expect(program.uniforms.u_fx0_speed.value).toBe(0);
    expect(program.uniforms.u_fx0_pause.value).toBe(0.4);
    expect(program.fragment).toContain('u_fx0_pause');
    expect(program.fragment).toContain('diagonalPosition');
    expect(program.fragment).toContain('uv + split');
    expect(program.fragment).toContain('uv - split');
  });

  it('composes pointer-local glitch with an independent pause setting', () => {
    const [background, cursor] = resolveEffects([
      { type: 'background-glitch' },
      { type: 'cursor-glitch', pause: 0.35, radius: 80, speed: 0, strength: 4 },
    ]);
    const program = composeProgram([background, cursor]);

    expect(cursor.definition.animated).toBe(true);
    expect(cursor.definition.glsl).toContain('v_uv - pointer');
    expect(cursor.definition.glsl).toContain('burst * amount');
    expect(cursor.definition.color).toContain('burst * amount');
    expect(cursor.options.pause).toBe(0.35);
    expect(program.fragment).toContain('u_fx1_radius');
    expect(program.fragment).toContain('u_fx0_pause');
    expect(program.fragment).toContain('u_fx1_pause');
    expect(program.uniforms.u_fx0_pause.value).toBe(0.714);
    expect(program.uniforms.u_fx1_pause.value).toBe(0.35);
    expect(program.uniforms.u_fx1_band.value).toBe(background.options.band);
    expect(program.uniforms.u_fx1_speed.value).toBe(0);
    expect(program.uniforms.u_fx1_strength.value).toBe(4);
    expect(cursor.options.band).toBe(background.options.band);
    expect(resolveEffects([{ type: 'cursor-glitch' }])[0].options.pause).toBe(0.2);
    expect(resolveEffects([{ type: 'cursor-glitch' }])[0].options.speed).toBe(
      background.options.speed,
    );
  });

  it('composes blur and halftone with independently configured uniforms', () => {
    const [blur, halftone] = resolveEffects([
      { type: 'cursor-blur', strength: 12, radius: 80 },
      { type: 'cursor-halftone', pixel: 6, strength: 0.5 },
    ]);
    const program = composeProgram([blur, halftone]);

    expect(program.uniforms.u_fx0_strength.value).toBe(12);
    expect(program.uniforms.u_fx0_radius.value).toBe(80);
    expect(program.uniforms.u_fx1_pixel.value).toBe(6);
    expect(program.uniforms.u_fx1_strength.value).toBe(0.5);
    expect(program.fragment).toContain('u_fx0_strength');
    expect(program.fragment).toContain('u_fx1_pixel');
  });

  it('resolves and composes new background and cursor effects', () => {
    const resolved = resolveEffects([
      { type: 'background-halftone', pixel: 12 },
      { type: 'background-dither', strength: 0.5 },
      { type: 'background-ascii', pixel: 20 },
      { type: 'cursor-ascii', radius: 80 },
      { type: 'background-glitch', speed: 0 },
      { type: 'cursor-glitch', strength: 4 },
    ]);
    const program = composeProgram(resolved);

    expect(resolved.map((effect) => effect.id)).toEqual([
      'background-halftone',
      'background-dither',
      'background-ascii',
      'cursor-ascii',
      'background-glitch',
      'cursor-glitch',
    ]);
    expect(program.uniforms.u_fx0_pixel.value).toBe(12);
    expect(program.uniforms.u_fx1_strength.value).toBe(0.5);
    expect(program.uniforms.u_fx2_pixel.value).toBe(20);
    expect(program.fragment).not.toMatch(/\bu_pixel\b/);
    expect(program.uniforms.u_fx3_radius.value).toBe(80);
    expect(program.uniforms.u_fx4_speed.value).toBe(0);
    expect(program.uniforms.u_fx5_strength.value).toBe(4);
    expect(composeProgram(resolveEffects([{ type: 'background-ascii' }])).uniforms.u_fx0_pixel.value)
      .toBe(12);
    expect(resolved.slice(0, 3).every((effect) => !effect.definition.animated)).toBe(true);
    expect(resolved[4].definition.animated).toBe('always');
    expect(resolved[5].definition.animated).toBe(true);
  });

  it('composes liquid movement with configurable trail controls', () => {
    const [liquid] = resolveEffects([
      { type: 'cursor-liquid', strength: 0.4, radius: 20, expand: 4, decay: 5 },
    ]);
    const program = composeProgram([liquid]);

    expect(liquid.definition.usesPointerTrail).toBe(true);
    expect(program.fragment).toContain('u_pointerTrail[i]');
    expect(program.fragment).toContain('float wave = sin(');
    expect(program.fragment).toContain('displacement += direction * wave * envelope * point.w;');
    expect(program.fragment).not.toContain('vec2 tangent');
    expect(program.fragment).toContain('u_origin - u_cursor');
    expect(program.fragment).toContain('displacement *= cursorMask;');
    expect(program.fragment).toContain('u_fx0_strength');
    expect(program.fragment).toContain('u_fx0_radius');
    expect(program.fragment).toContain('u_fx0_expand');
    expect(program.fragment).toContain('u_fx0_decay');
    expect(program.uniforms.u_fx0_strength.value).toBe(0.4);
    expect(program.uniforms.u_fx0_expand.value).toBe(4);
  });

  it('composes a pointer-independent background channel split with cursor effects', () => {
    const [background, cursor] = resolveEffects([
      { type: 'background-chromatic', strength: 12 },
      { type: 'cursor-chromatic', strength: 0.2 },
    ]);
    const program = composeProgram([background, cursor]);

    expect(background.definition.color).not.toMatch(/\b(pointer|u_presence|u_mouse)\b/);
    expect(background.definition.animated).toBe('always');
    expect(program.fragment).toContain('cos(u_time * u_fx0_speed)');
    expect(program.fragment).toContain('u_fx0_strength * animation / max(size.x, 1.0)');
    expect(program.fragment).toContain('uv + chromaticOffset');
    expect(program.fragment).toContain('uv - chromaticOffset');
    expect(program.fragment.match(/- originalColor\.r/g)).toHaveLength(2);
    expect(program.fragment.match(/- originalColor\.b/g)).toHaveLength(2);
    expect(program.fragment).toContain('u_fx1_strength * falloff');
    expect(program.uniforms.u_fx0_strength.value).toBe(12);
    expect(program.uniforms.u_fx0_speed.value).toBe(1);
    expect(program.uniforms.u_fx1_strength.value).toBe(0.2);
    expect(resolveEffects([{ type: 'background-chromatic' }])[0].options.strength).toBe(8);
    expect(resolveEffects([{ type: 'background-chromatic', speed: 0 }])[0].options.speed).toBe(0);
  });

  it('composes pointer-independent liquid flow with other effects', () => {
    const [background, cursor] = resolveEffects([
      { type: 'background-liquid', strength: 12, speed: 0 },
      { type: 'cursor-lens' },
    ]);
    const program = composeProgram([background, cursor]);

    expect(background.definition.animated).toBe('always');
    expect(background.definition.glsl).not.toMatch(/\b(pointer|u_presence|u_mouse|u_cursor)\b/);
    expect(program.fragment).toContain('time * u_fx0_speed');
    expect(program.fragment).toContain('u_fx1_magnification');
    expect(program.uniforms.u_fx0_strength.value).toBe(12);
    expect(program.uniforms.u_fx0_speed.value).toBe(0);
  });

  it('uses the same default speed and strength for background effects', () => {
    const [chromatic, liquid] = resolveEffects([
      { type: 'background-chromatic' },
      { type: 'background-liquid' },
    ]);

    expect(liquid.options.speed).toBe(chromatic.options.speed);
    expect(liquid.options.strength).toBe(chromatic.options.strength);
  });
});
