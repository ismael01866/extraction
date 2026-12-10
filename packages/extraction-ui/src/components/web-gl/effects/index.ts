import { chromatic } from './chromatic';
import { dither } from './dither';
import { lens } from './lens';
import { liquid } from './liquid';
import { pixel } from './pixel';
import { ripple } from './ripple';

export { defineWebGlEffect } from './define-effect';

export const effects = {
  lens: lens,
  liquid,
  chromatic: chromatic,
  dither,
  pixel,
  ripple,
};
