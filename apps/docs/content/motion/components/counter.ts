export const cfg = {
  class: 'counter',
  api: {
    as: {
      type: 'ElementType',
      default: 'span',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    decimals: {
      type: 'number',
      default: '0',
    },
    formatter: {
      type: 'function',
      default: '',
    },
    initialValue: {
      type: 'number',
      default: '0',
    },
    value: {
      type: 'number',
      default: '0',
    },
  },
  selectors: {
    Counter: {
      default: 'ex-counter',
    },
  },
};
