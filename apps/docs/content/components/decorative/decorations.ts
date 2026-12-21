import { positionValues } from 'extraction-ui';

export const cfg = {
  class: 'decorations',
  positions: positionValues,
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    indicator: {
      type: 'React.ReactNode',
      default: '',
    },
    positions: {
      type: 'string[]',
      default:
        "['pos-out-top-start', 'pos-out-top-end', 'pos-out-bottom-start', 'pos-out-bottom-end']",
    },
  },
  selectors: {
    Decorations: {
      default: 'ex-decorations',
    },
  },
};

export const indicatorCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
  },
  selectors: {
    'Decorations.Indicator': {
      default: 'ex-decorations-indicator',
    },
  },
};
