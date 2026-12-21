import { DecorationsIndicator, DecorationsRoot } from './decorations';

export type { DecorationsIndicatorProps, DecorationsProps } from './decorations.types';

export const Decorations = Object.assign(DecorationsRoot, {
  Indicator: DecorationsIndicator,
});
