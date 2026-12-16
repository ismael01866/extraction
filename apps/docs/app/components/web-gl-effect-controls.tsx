'use client';

import type { ReactNode } from 'react';

import { Grid, HStack, IconButton, NativeSelect, Slider, Stack } from 'extraction-ui';
import { LuPlus, LuX } from 'react-icons/lu';

type RangeControlProps = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  formatValue: (value: number) => string;
  onChange: (value: number) => void;
};

type WebGLEffectControlsLayoutProps = {
  preview: ReactNode;
  children: ReactNode;
};

type ColorControlProps = {
  id: string;
  value: string[];
  maxColors?: number;
  onChange: (colors: string[]) => void;
};

type SelectControlOption<Value extends string> = {
  label: string;
  value: Value;
};

type SelectControlProps<Value extends string> = {
  id: string;
  label: string;
  name?: string;
  options: readonly SelectControlOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

export function RangeControl({
  id,
  label,
  min,
  max,
  step,
  value,
  formatValue,
  onChange,
}: RangeControlProps) {
  return (
    <Stack className="gap-y-3">
      <HStack className="justify-between">
        <span id={id} className="text-sm">
          {label}
        </span>
        <output className="text-xs font-semibold">{formatValue(value)}</output>
      </HStack>

      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(values) => onChange(values[0] ?? min)}
      >
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        <Slider.Thumb aria-labelledby={id} aria-valuetext={formatValue(value)} />
      </Slider>
    </Stack>
  );
}

export function WebGLEffectControlsLayout({ preview, children }: WebGLEffectControlsLayoutProps) {
  return (
    <Grid className="flex-1 gap-8 md:grid-cols-4">
      <div className="size-full md:col-span-3">{preview}</div>
      <Stack className="size-full gap-8 md:col-span-1">{children}</Stack>
    </Grid>
  );
}

export function SelectControl<Value extends string>({
  id,
  label,
  name = id,
  options,
  value,
  onChange,
}: SelectControlProps<Value>) {
  return (
    <Stack className="gap-4">
      <label className="text-sm" htmlFor={id}>
        {label}
      </label>
      <NativeSelect className="variant-flushed w-full">
        <NativeSelect.Field
          id={id}
          className="px-0"
          name={name}
          value={value}
          onChange={(event) => {
            const option = options.find((item) => item.value === event.currentTarget.value);
            if (option) onChange(option.value);
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Icon aria-hidden="true" className="inset-e-0" />
      </NativeSelect>
    </Stack>
  );
}

export function ColorControl({ id, value, maxColors = 6, onChange }: ColorControlProps) {
  const updateColor = (index: number, color: string) => {
    onChange(
      value.map((currentColor, colorIndex) => (colorIndex === index ? color : currentColor)),
    );
  };

  const addColor = () => {
    if (value.length >= maxColors) return;
    onChange([...value, '#000000']);
  };

  const removeColor = (index: number) => {
    if (value.length <= 1) return;
    onChange(value.filter((_, colorIndex) => colorIndex !== index));
  };

  return (
    <fieldset className="space-y-4">
      <legend className="flex w-full items-center justify-between text-sm">
        Colors
        <IconButton
          type="button"
          aria-label="Add color"
          className="icon-button-sm variant-ghost palette-neutral -me-1 size-6"
          disabled={value.length >= maxColors}
          onClick={addColor}
        >
          <LuPlus />
        </IconButton>
      </legend>

      <Grid className="gap-x-2 gap-y-4 md:grid-cols-2">
        {value.map((color, index) => {
          const colorId = `${id}-${index}`;

          return (
            <HStack
              className="variant-outline palette-neutral justify-between gap-0 overflow-hidden rounded-sm"
              key={colorId}
            >
              <label className="sr-only" htmlFor={colorId}>
                Color {index + 1}
              </label>
              <input
                id={colorId}
                className="web-gl-color-input h-4 w-full cursor-pointer"
                type="color"
                value={color}
                onChange={(event) => updateColor(index, event.currentTarget.value)}
              />
              <IconButton
                type="button"
                aria-label={`Remove color ${index + 1}`}
                className="icon-button-sm variant-subtle palette-neutral text-2xs size-4"
                disabled={value.length === 1}
                onClick={() => removeColor(index)}
              >
                <LuX />
              </IconButton>
            </HStack>
          );
        })}
      </Grid>
    </fieldset>
  );
}
