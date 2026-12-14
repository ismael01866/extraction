export const cfg = {
  api: {
    'effect.type': {
      type: 'string',
      default: 'bg-dither',
    },
    'effect.pixel': {
      type: 'number',
      default: '4',
    },
    'effect.strength': {
      type: 'number',
      default: '1',
    },
    'effect.bg': {
      type: 'string',
      default: '#000000',
    },
    'effect.bgOpacity': {
      type: 'number',
      default: '1',
    },
    'effect.colors': {
      type: 'string[] | "source"',
      default: 'source',
    },
  },
};
