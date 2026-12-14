import { bgChromatic } from './bg-chromatic';
import { bgDither } from './bg-dither';
import { bgGlitch } from './bg-glitch';
import { bgHalftone } from './bg-halftone';
import { bgLiquid } from './bg-liquid';
import { cursorChromatic } from './cursor-chromatic';
import { cursorDither } from './cursor-dither';
import { cursorGlitch } from './cursor-glitch';
import { cursorHalftone } from './cursor-halftone';
import { cursorLens } from './cursor-lens';
import { cursorLiquid } from './cursor-liquid';
import { cursorPixel } from './cursor-pixel';
import { cursorRipple } from './cursor-ripple';

export const effects = {
  'bg-chromatic': bgChromatic,
  'bg-dither': bgDither,
  'bg-glitch': bgGlitch,
  'bg-halftone': bgHalftone,
  'bg-liquid': bgLiquid,
  'cursor-chromatic': cursorChromatic,
  'cursor-dither': cursorDither,
  'cursor-glitch': cursorGlitch,
  'cursor-halftone': cursorHalftone,
  'cursor-lens': cursorLens,
  'cursor-liquid': cursorLiquid,
  'cursor-pixel': cursorPixel,
  'cursor-ripple': cursorRipple,
};

export { defineWebGlEffect } from './define-effect';
