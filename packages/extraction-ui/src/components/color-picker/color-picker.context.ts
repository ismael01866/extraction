'use client';

import { createContext, useContext } from 'react';

import { ColorPickerContextValue } from './color-picker.types';

export const ColorPickerContext = createContext<ColorPickerContextValue | null>(null);

export const useColorPicker = () => {
  const context = useContext(ColorPickerContext);

  if (!context) {
    throw new Error('ColorPicker components must be used within ColorPicker');
  }

  return context;
};
