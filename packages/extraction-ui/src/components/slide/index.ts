import { SlideItem, SlideRoot } from './slide';

export type { SlideDirection, SlideItemProps, SlideProps } from './slide.types';

export const Slide = Object.assign(SlideRoot, { Item: SlideItem });
