import { dither } from './dither';
import { glitch } from './glitch';
import { halftone } from './halftone';

export const filters = {
  'filter-dither': dither,
  'filter-glitch': glitch,
  'filter-halftone': halftone,
};
