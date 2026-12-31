import { FlipBack, FlipFront, FlipRoot } from './flip';

export type { FlipDirection, FlipFaceProps, FlipProps } from './flip.types';

export const Flip = Object.assign(FlipRoot, { Front: FlipFront, Back: FlipBack });
