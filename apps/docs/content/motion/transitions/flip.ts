export const flipCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    active: {
      type: 'boolean',
      default: '',
    },
    direction: {
      type: 'enum of ["horizontal", "vertical"]',
      default: 'horizontal',
    },
  },
  selectors: {
    Flip: {
      default: 'ex-flip',
    },
  },
};

export const flipFrontCfg = {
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
    'Flip.Front': {
      default: 'ex-flip-item',
    },
  },
};

export const flipBackCfg = {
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
    'Flip.Back': {
      default: 'ex-flip-item',
    },
  },
};
