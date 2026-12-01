export const fitTextCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'svg',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
  },
  selectors: {
    FitText: {
      default: 'ex-fit-text',
    },
  },
};

export const fitTextContentCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'foreignObject',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
  },
  selectors: {
    'FitText.Content': {
      default: 'ex-fit-text-content',
    },
  },
};

export const fitTextTargetCfg = {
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
    'FitText.Target': {
      default: 'ex-fit-text-target',
    },
  },
};
