import {
  ColorPickerAlphaSlider,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerFormat,
  ColorPickerHueSlider,
  ColorPickerInput,
  ColorPickerPortal,
  ColorPickerRoot,
  ColorPickerSection,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from './color-picker';

export type {
  ColorPickerProps,
  ColorPickerTriggerProps,
  ColorPickerContentProps,
  ColorPickerSectionProps,
  ColorPickerSwatchProps,
  ColorPickerAreaProps,
  ColorPickerSliderProps,
  ColorPickerInputProps,
  ColorPickerInputRenderProps,
  ColorPickerPortalProps,
  ColorPickerFormatProps,
  ColorPickerFormatRenderProps,
} from './color-picker.types';
export type { ColorFormat } from './color-picker.utils';

export const ColorPicker = Object.assign(ColorPickerRoot, {
  Trigger: ColorPickerTrigger,
  Portal: ColorPickerPortal,
  Content: ColorPickerContent,
  Section: ColorPickerSection,
  Swatch: ColorPickerSwatch,
  Area: ColorPickerArea,
  HueSlider: ColorPickerHueSlider,
  AlphaSlider: ColorPickerAlphaSlider,
  Format: ColorPickerFormat,
  Input: ColorPickerInput,
});
