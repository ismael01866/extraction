export const cfg = {
  class: 'web-gl',
};

export const webGlCfg = {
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
    WebGl: {
      default: 'ex-web-gl',
    },
  },
};

export const webGlCanvasCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'canvas',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
  },
  selectors: {
    'WebGl.Canvas': {
      default: 'ex-web-gl-canvas',
    },
  },
};

export const webGlImageCfg = {
  api: {
    children: {
      type: 'ReactElement',
      default: '',
    },
    effect: {
      type: 'WebGlEffectConfig[]',
      default: '',
    },
  },
  selectors: {
    'WebGl.Image': {
      default: 'ex-image',
    },
  },
};

export const webGlTextCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    effect: {
      type: 'WebGlEffectConfig[]',
      default: '',
    },
  },
};
