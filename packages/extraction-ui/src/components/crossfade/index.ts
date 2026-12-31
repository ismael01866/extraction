import { CrossfadeItem, CrossfadeRoot } from './crossfade';

export type { CrossfadeItemProps, CrossfadeProps } from './crossfade.types';

export const Crossfade = Object.assign(CrossfadeRoot, { Item: CrossfadeItem });
