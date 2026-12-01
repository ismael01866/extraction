export const cfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    onStuckChange: {
      type: 'function',
      default: '',
    },
  },
  selectors: {
    Sticky: {
      default: 'ex-sticky',
    },
  },
};
