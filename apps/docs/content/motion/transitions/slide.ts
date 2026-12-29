export const slideCfg = {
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
      type: 'enum of ["up", "down", "left", "right"]',
      default: 'up',
    },
  },
  selectors: {
    Slide: {
      default: 'ex-slide',
    },
  },
};

export const slideItemCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    side: {
      type: 'enum of [0, 1]',
      default: '',
    },
  },
  selectors: {
    'Slide.Item': {
      default: 'ex-slide-item',
    },
  },
};
