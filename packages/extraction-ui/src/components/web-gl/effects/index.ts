import { colors } from './colors';
import { cursors } from './cursors';
import { distortions } from './distortions';
import { fills } from './fills';
import { filters } from './filters';
import { interactive } from './interactive';

export const effects = {
  ...colors,
  ...cursors,
  ...distortions,
  ...fills,
  ...filters,
  ...interactive,
};

export { defineWebGLEffect } from './define-effect';
