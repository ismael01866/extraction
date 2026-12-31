export const crossfadeCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    active: {
      type: 'boolean',
      default: '',
    },
  },
  selectors: {
    Crossfade: {
      default: 'ex-crossfade',
    },
  },
};

export const crossfadeItemCfg = {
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
    'Crossfade.Item': {
      default: 'ex-crossfade-item',
    },
  },
};
