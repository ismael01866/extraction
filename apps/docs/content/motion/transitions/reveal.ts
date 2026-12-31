export const revealCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    active: {
      type: 'boolean',
      default: '',
    },
    direction: {
      type: 'enum of ["up", "down", "left", "right"]',
      default: 'up',
    },
  },
  selectors: {
    Reveal: {
      default: 'ex-reveal',
    },
  },
};
