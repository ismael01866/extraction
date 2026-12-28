'use client';

import React, {
  ChangeEvent,
  ElementType,
  PointerEvent,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import './color-picker.css';

import { cn } from '../../utils';
import { ColorSwatch } from '../color-swatch';
import { Element } from '../element';
import { Input } from '../input';
import { NativeSelect } from '../native-select';
import { ColorPickerContext, useColorPicker } from './color-picker.context';
import {
  ColorPickerAreaProps,
  ColorPickerContentProps,
  ColorPickerContextValue,
  ColorPickerFormatProps,
  ColorPickerInputProps,
  ColorPickerPortalProps,
  ColorPickerProps,
  ColorPickerSectionProps,
  ColorPickerSliderProps,
  ColorPickerSwatchProps,
  ColorPickerTriggerProps,
} from './color-picker.types';
import { ColorFormat, HSVA, formatColor, parseColor } from './color-picker.utils';

import * as Popover from '@radix-ui/react-popover';

const initialColor: HSVA = { h: 0, s: 0, v: 0, a: 1 };
const ColorPickerPortalContext = createContext(false);

export const ColorPickerRoot = (props: ColorPickerProps) => {
  const {
    children,
    defaultValue = '#000000',
    disabled = false,
    name,
    value,
    onValueChange,
    ...rest
  } = props;

  const [internalColor, setInternalColor] = useState(
    () => parseColor(defaultValue) ?? initialColor,
  );

  const [format, setFormat] = useState<ColorFormat>('hex');
  const parsed = value === undefined ? null : parseColor(value);

  const color =
    value === undefined
      ? internalColor
      : parsed && formatColor(parsed) === formatColor(internalColor)
        ? internalColor
        : (parsed ?? initialColor);

  const setColor = useCallback(
    (next: HSVA) => {
      if (disabled) return;

      setInternalColor(next);

      const result = formatColor(next);
      if (result !== formatColor(color)) onValueChange?.(result);
    },
    [color, disabled, onValueChange],
  );

  const context: ColorPickerContextValue = useMemo(
    () => ({
      color,
      setColor,
      format,
      setFormat,
      disabled,
    }),
    [color, setColor, format, setFormat, disabled],
  );

  return (
    <ColorPickerContext.Provider value={context}>
      <Popover.Root {...rest}>{children}</Popover.Root>
      {name ? (
        <input type="hidden" name={name} value={formatColor(color, format)} disabled={disabled} />
      ) : null}
    </ColorPickerContext.Provider>
  );
};

ColorPickerRoot.displayName = 'ColorPicker';

export const ColorPickerTrigger = <T extends ElementType = 'button'>(
  props: ColorPickerTriggerProps<T>,
) => {
  const { as = 'button', asChild = false, children, ...rest } = props;
  const { disabled } = useColorPicker();

  return (
    <Popover.Trigger {...rest} asChild>
      <Element
        as={as as ElementType}
        asChild={asChild}
        cssClassName="ex-color-picker-trigger"
        disabled={disabled}
      >
        {children}
      </Element>
    </Popover.Trigger>
  );
};

ColorPickerTrigger.displayName = 'ColorPicker.Trigger';

export const ColorPickerPortal = (props: ColorPickerPortalProps) => {
  const { children, ...rest } = props;

  return (
    <ColorPickerPortalContext.Provider value>
      <Popover.Portal {...rest}>{children}</Popover.Portal>
    </ColorPickerPortalContext.Provider>
  );
};

ColorPickerPortal.displayName = 'ColorPicker.Portal';

export const ColorPickerSwatch = <T extends ElementType = 'div'>(
  props: ColorPickerSwatchProps<T>,
) => {
  const { as = 'div', children, className, style, ...rest } = props;
  const { color } = useColorPicker();

  return (
    <ColorSwatch
      as={as as ElementType}
      aria-hidden
      className={cn('ex-color-picker-swatch', className)}
      style={{ ...style, backgroundColor: formatColor(color, 'rgb') }}
      {...rest}
    >
      {children}
    </ColorSwatch>
  );
};

ColorPickerSwatch.displayName = 'ColorPicker.Swatch';

export const ColorPickerContent = <T extends ElementType = 'div'>(
  props: ColorPickerContentProps<T>,
) => {
  const { as = 'div', asChild = false, children, ...rest } = props;

  const { disabled } = useColorPicker();
  const isPortalled = useContext(ColorPickerPortalContext);

  if (!isPortalled) {
    return (
      <Element
        as={as as ElementType}
        asChild={asChild}
        cssClassName="ex-color-picker-content"
        {...rest}
        data-disabled={disabled || undefined}
      >
        {children}
      </Element>
    );
  }

  return (
    <Popover.Content asChild {...rest} data-disabled={disabled || undefined}>
      <Element as={as as ElementType} asChild={asChild} cssClassName="ex-color-picker-content">
        {children}
      </Element>
    </Popover.Content>
  );
};

ColorPickerContent.displayName = 'ColorPicker.Content';

export const ColorPickerSection = <T extends ElementType = 'div'>(
  props: ColorPickerSectionProps<T>,
) => {
  const { as = 'div', children, ...rest } = props;

  return (
    <Element as={as as ElementType} cssClassName="ex-color-picker-section" {...rest}>
      {children}
    </Element>
  );
};

ColorPickerSection.displayName = 'ColorPicker.Section';

export const ColorPickerArea = <T extends ElementType = 'div'>(props: ColorPickerAreaProps<T>) => {
  const {
    as = 'div',
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ...rest
  } = props;
  const { color, setColor, disabled } = useColorPicker();

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const clamp = (n: number) => Math.min(1, Math.max(0, n));

    setColor({
      ...color,
      s: clamp((event.clientX - rect.left) / rect.width),
      v: 1 - clamp((event.clientY - rect.top) / rect.height),
    });
  };

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-color-picker-area"
      style={{ ...style, backgroundColor: 'hsl(' + color.h + ', 100%, 50%)' }}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || disabled || event.button !== 0) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event);
        if (
          !event.defaultPrevented &&
          !disabled &&
          event.currentTarget.hasPointerCapture(event.pointerId)
        )
          update(event);
      }}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      {...rest}
    >
      <span
        className="ex-color-picker-area-thumb"
        style={{ left: color.s * 100 + '%', top: (1 - color.v) * 100 + '%' }}
      />
    </Element>
  );
};

ColorPickerArea.displayName = 'ColorPicker.Area';

const ColorPickerSlider = <T extends ElementType = 'input'>(
  props: ColorPickerSliderProps<T> & { channel: 'h' | 'a' },
) => {
  const { as = 'input', channel, onChange, ...rest } = props;

  const { color, disabled, setColor } = useColorPicker();
  const hue = channel === 'h';

  return (
    <Element
      as={as as ElementType}
      cssClassName={cn(
        'ex-color-picker-slider',
        hue ? 'ex-color-picker-hue-slider' : 'ex-color-picker-alpha-slider',
      )}
      {...rest}
      disabled={disabled}
      min={0}
      max={hue ? 360 : 100}
      step={1}
      type="range"
      style={
        hue
          ? rest.style
          : ({
              ...rest.style,
              '--ex-color-picker-color': formatColor({ ...color, a: 1 }, 'rgb'),
            } as React.CSSProperties)
      }
      value={Math.round(color[channel] * (hue ? 1 : 100))}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        setColor({
          ...color,
          [channel]: Number(event.target.value) / (hue ? 1 : 100),
        });
        onChange?.(event);
      }}
    />
  );
};

export const ColorPickerHueSlider = <T extends ElementType = 'input'>(
  props: ColorPickerSliderProps<T>,
) => {
  return <ColorPickerSlider aria-label="hue" {...props} channel="h" />;
};

ColorPickerHueSlider.displayName = 'ColorPicker.HueSlider';

export const ColorPickerAlphaSlider = <T extends ElementType = 'input'>(
  props: ColorPickerSliderProps<T>,
) => {
  return <ColorPickerSlider aria-label="opacity" {...props} channel="a" />;
};

ColorPickerAlphaSlider.displayName = 'ColorPicker.AlphaSlider';

export const ColorPickerInput = <T extends ElementType = 'input'>(
  props: ColorPickerInputProps<T>,
) => {
  const { color, disabled, format, setColor } = useColorPicker();
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const text = event.target.value;
    setDraft(text);

    const parsed = parseColor(text);
    if (parsed) {
      setColor(parsed);
    }

    props.onChange?.(event);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    setDraft(null);
    props.onBlur?.(event);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === 'Escape') {
      setDraft(null);
    }

    props.onKeyDown?.(event);
  };

  const value = draft ?? formatColor(color, format);

  if (typeof props.children === 'function') {
    return props.children({
      value,
      disabled,
      onChange: handleChange,
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
    });
  }

  const { as = 'input', className, ...rest } = props;

  return (
    <Input className="input-sm">
      <Input.Field
        {...rest}
        as={as as ElementType}
        className={cn('ex-color-picker-input', className)}
        disabled={disabled}
        type="text"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    </Input>
  );
};

ColorPickerInput.displayName = 'ColorPicker.Input';

export const ColorPickerFormat = <T extends ElementType = 'select'>(
  props: ColorPickerFormatProps<T>,
) => {
  const { disabled, format, setFormat } = useColorPicker();

  const createChangeHandler = (onChange?: React.ChangeEventHandler<HTMLSelectElement>) => {
    return (event: ChangeEvent<HTMLSelectElement>) => {
      if (disabled) return;

      setFormat(event.target.value as ColorFormat);
      onChange?.(event);
    };
  };

  if (typeof props.children === 'function') {
    const onChange = createChangeHandler(props.onChange);

    return props.children({
      format: format,
      disabled,
      onChange,
    });
  }

  const { as = 'select', className, onChange, ...rest } = props;

  return (
    <NativeSelect className="native-select-sm">
      <NativeSelect.Field
        {...rest}
        as={as as ElementType}
        className={cn('ex-color-picker-format', className)}
        disabled={disabled}
        value={format}
        onChange={createChangeHandler(onChange)}
      >
        <option value="hex">HEX</option>
        <option value="rgb">RGB</option>
        <option value="hsl">HSL</option>
      </NativeSelect.Field>
      <NativeSelect.Icon />
    </NativeSelect>
  );
};

ColorPickerFormat.displayName = 'ColorPicker.Format';
