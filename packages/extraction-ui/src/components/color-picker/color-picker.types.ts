import { ComponentProps, ElementType, ReactNode } from 'react';

import { ElementProps, MergeElementProps } from '../element';
import { ColorFormat, HSVA } from './color-picker.utils';

import * as Popover from '@radix-ui/react-popover';

export type ColorPickerProps = ComponentProps<typeof Popover.Root> & {
  value?: string;
  defaultValue?: string;
  name?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
};

export type ColorPickerPortalProps = ComponentProps<typeof Popover.Portal>;

type ColorPickerElementProps<T extends ElementType> = Omit<ElementProps<T>, 'disabled'>;

export type ColorPickerTriggerProps<T extends ElementType = 'button'> = MergeElementProps<
  ColorPickerElementProps<T>,
  Omit<
    ComponentProps<typeof Popover.Trigger>,
    'as' | 'asChild' | 'className' | 'children' | 'disabled'
  >
>;

export type ColorPickerContentProps<T extends ElementType = 'div'> = MergeElementProps<
  ColorPickerElementProps<T>,
  Omit<ComponentProps<typeof Popover.Content>, 'as' | 'asChild' | 'className' | 'children'>
>;

export type ColorPickerSectionProps<T extends ElementType = 'div'> = ColorPickerElementProps<T>;

export type ColorPickerSwatchProps<T extends ElementType = 'div'> = Omit<
  ColorPickerElementProps<T>,
  'color'
>;

export type ColorPickerAreaProps<T extends ElementType = 'div'> = Omit<
  ColorPickerElementProps<T>,
  'asChild' | 'style' | 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
> &
  Pick<ComponentProps<'div'>, 'style'> &
  Pick<
    ComponentProps<'div'>,
    'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
  >;

export type ColorPickerSliderProps<T extends ElementType = 'input'> = Omit<
  ColorPickerElementProps<T>,
  'asChild' | 'children' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'onChange'
> &
  Pick<ComponentProps<'input'>, 'onChange' | 'style'>;

type ColorPickerInputDefaultProps<T extends ElementType> = Omit<
  ColorPickerElementProps<T>,
  'asChild' | 'children' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'onKeyDown'
> &
  Pick<ComponentProps<'input'>, 'onChange' | 'onBlur' | 'onKeyDown'> & {
    children?: never;
  };

type ColorPickerInputCustomProps = Pick<
  ComponentProps<'input'>,
  'onChange' | 'onBlur' | 'onKeyDown'
> & {
  children: (props: ColorPickerInputRenderProps) => ReactNode;
};

export type ColorPickerInputProps<T extends ElementType = 'input'> =
  ColorPickerInputDefaultProps<T> | ColorPickerInputCustomProps;

export type ColorPickerInputRenderProps = {
  value: string;
  disabled: boolean;
  onChange: NonNullable<ComponentProps<'input'>['onChange']>;
  onBlur: NonNullable<ComponentProps<'input'>['onBlur']>;
  onKeyDown: NonNullable<ComponentProps<'input'>['onKeyDown']>;
};

type ColorPickerFormatDefaultProps<T extends ElementType> = Omit<
  ColorPickerElementProps<T>,
  'asChild' | 'value' | 'defaultValue' | 'children' | 'onChange'
> &
  Pick<ComponentProps<'select'>, 'onChange'> & {
    children?: never;
  };

type ColorPickerFormatCustomProps = Pick<ComponentProps<'select'>, 'onChange'> & {
  children: (props: ColorPickerFormatRenderProps) => ReactNode;
};

export type ColorPickerFormatProps<T extends ElementType = 'select'> =
  ColorPickerFormatDefaultProps<T> | ColorPickerFormatCustomProps;

export type ColorPickerFormatRenderProps = {
  format: ColorFormat;
  disabled: boolean;
  onChange: NonNullable<ComponentProps<'select'>['onChange']>;
};

export type ColorPickerContextValue = {
  color: HSVA;
  setColor: (color: HSVA) => void;
  format: ColorFormat;
  setFormat: (format: ColorFormat) => void;
  disabled: boolean;
};
