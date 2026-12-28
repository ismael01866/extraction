import { colorPaletteValues, sizeValues } from 'extraction-ui';

export const cfg = {
  class: 'color-picker',
  colorPalette: colorPaletteValues,
  colorPaletteClass: 'palette',
  sizes: sizeValues.filter((size) => ['sm', 'md'].includes(size as string)),
  sizeClass: 'color-picker-content',
};

export const colorPickerCfg = {
  api: {
    defaultOpen: {
      type: 'boolean',
      default: 'false',
    },
    defaultValue: {
      type: 'string',
      default: '#000000',
    },
    disabled: {
      type: 'boolean',
      default: 'false',
    },
    modal: {
      type: 'boolean',
      default: 'false',
    },
    name: {
      type: 'string',
      default: '',
    },
    open: {
      type: 'boolean',
      default: 'false',
    },
    value: {
      type: 'string',
      default: '',
    },
    onOpenChange: {
      type: 'function',
      default: '',
    },
    onValueChange: {
      type: 'function',
      default: '',
    },
  },
};

export const colorPickerTriggerCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'button',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
  },
  selectors: {
    'ColorPicker.Trigger': {
      default: 'ex-color-picker-trigger',
    },
  },
};

export const colorPickerPortalCfg = {
  api: {
    container: {
      type: 'HTMLElement',
      default: 'document.body',
    },
    forceMount: {
      type: 'boolean',
      default: 'false',
    },
  },
};

export const colorPickerContentCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
    asChild: {
      type: 'boolean',
      default: 'false',
    },
    align: {
      type: 'enum of ["start", "center", "end"]',
      default: 'center',
    },
    alignOffset: {
      type: 'number',
      default: '0',
    },
    arrowPadding: {
      type: 'number',
      default: '0',
    },
    forceMount: {
      type: 'boolean',
      default: 'false',
    },
    hideWhenDetached: {
      type: 'boolean',
      default: 'false',
    },
    side: {
      type: 'enum of ["top", "right", "bottom", "left"]',
      default: 'bottom',
    },
    sideOffset: {
      type: 'number',
      default: '0',
    },
    sticky: {
      type: 'enum of ["always", "partial"]',
      default: 'partial',
    },
  },
  selectors: {
    'ColorPicker.Content': {
      default: 'ex-color-picker-content',
    },
  },
};

export const colorPickerSwatchCfg = {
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
    'ColorPicker.Swatch': {
      default: 'ex-color-picker-swatch',
    },
  },
};

export const colorPickerSectionCfg = {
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
    'ColorPicker.Section': {
      default: 'ex-color-picker-section',
    },
  },
};

export const colorPickerAreaCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'div',
    },
  },
  selectors: {
    'ColorPicker.Area': {
      default: 'ex-color-picker-area',
    },
  },
};

export const colorPickerHueSliderCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'input',
    },
  },
  selectors: {
    'ColorPicker.HueSlider': {
      default: 'ex-color-picker-hue-slider',
    },
  },
};

export const colorPickerAlphaSliderCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'input',
    },
  },
  selectors: {
    'ColorPicker.AlphaSlider': {
      default: 'ex-color-picker-alpha-slider',
    },
  },
};

export const colorPickerInputCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'input',
    },
  },
  selectors: {
    'ColorPicker.Input': {
      default: 'ex-color-picker-input',
    },
  },
};

export const colorPickerFormatCfg = {
  api: {
    as: {
      type: 'ElementType',
      default: 'select',
    },
  },
  selectors: {
    'ColorPicker.Format': {
      default: 'ex-color-picker-format',
    },
  },
};
