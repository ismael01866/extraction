export const cfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'span',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    by: {
      type: "'letter' | 'word' | 'line'",
      default: 'letter',
    },
    splitClassName: {
      type: 'string',
      default: '',
      description: 'Classes applied to each generated part, with an automatic 35ms stagger.',
    },
  },
  selectors: {
    SplitText: {
      default: 'ex-split-text',
    },
  },
};
