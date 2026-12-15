export const cfg = {
  api: {
    'effect.type': {
      type: 'string',
      default: 'bg-flow',
    },
    'effect.colors': {
      type: 'string[] | "source"',
      default: 'source',
    },
    'effect.speed': {
      type: 'number',
      default: '1',
    },
    'effect.distortion': {
      type: 'number',
      default: '0.5',
    },
    'effect.seed': {
      type: 'number',
      default: '0',
    },
  },
};
