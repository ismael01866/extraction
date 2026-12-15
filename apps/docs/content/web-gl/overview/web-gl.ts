export const cfg = {
  class: 'web-gl',
};

export const webGLCfg = {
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
    WebGL: {
      default: 'ex-web-gl',
    },
  },
};

export const webGLCanvasCfg = {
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
    'WebGL.Canvas': {
      default: 'ex-web-gl-canvas',
    },
  },
};

export const webGLImageCfg = {
  api: {
    src: {
      type: 'string',
      default: '',
    },
    alt: {
      type: 'string',
      default: '',
    },
    effect: {
      type: 'Array<{}>',
      default: '[]',
    },
  },
  selectors: {
    'WebGL.Image': {
      default: 'ex-web-gl-image',
    },
  },
};

export const webGLTextCfg = {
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
      type: 'Array<{}>',
      default: '',
    },
  },
};

export const webGLFillCfg = {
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
      type: 'Array<{}>',
      default: '[]',
    },
  },
  selectors: {
    'WebGL.Fill': {
      default: 'ex-web-gl-fill',
    },
  },
};

export const webGLEffectCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    effect: {
      type: 'Array<{}>',
      default: '[]',
    },
  },
  selectors: {
    'WebGL.Effect': {
      default: 'ex-web-gl-effect',
    },
  },
};
