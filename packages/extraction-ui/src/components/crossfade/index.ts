import { MotionItem } from '../motion-pair/motion-pair';
import { CrossfadeRoot } from './crossfade';

export type { CrossfadeItemProps, CrossfadeProps } from './crossfade.types';

export const Crossfade = Object.assign(CrossfadeRoot, { Item: MotionItem });
