export const cfg = {
  class: 'hover-preview',
};

export const hoverPreviewCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    disabled: {
      type: 'boolean',
      default: 'false',
    },
    follow: {
      type: 'boolean | "x" | "y"',
      default: 'true',
    },
    offset: {
      type: 'function',
      default: '',
    },
    smooth: {
      type: 'number',
      default: '0',
    },
  },
  selectors: {
    HoverPreview: {
      default: 'ex-hover-preview',
    },
  },
};

export const hoverPreviewContentCfg = {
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
    'HoverPreview.Content': {
      default: 'ex-hover-preview-content',
    },
  },
};
