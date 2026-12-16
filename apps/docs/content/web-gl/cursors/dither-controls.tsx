'use client';

import { useState } from 'react';

import { RangeControl, SelectControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const COLOR_MODE_OPTIONS = [
  { value: 'auto', label: 'Automatic' },
  { value: 'custom', label: 'Custom' },
] as const;
type DitherColorMode = (typeof COLOR_MODE_OPTIONS)[number]['value'];

export function Controls() {
  const [colorMode, setColorMode] = useState<DitherColorMode>('auto');
  const [color, setColor] = useState('#39ff14');
  const [decay, setDecay] = useState(0.9);
  const [motionForce, setMotionForce] = useState(0.5);
  const [inversion, setInversion] = useState(1);
  const [pixelSize, setPixelSize] = useState(10);
  const [radiusPx, setRadiusPx] = useState(50);
  const [strength, setStrength] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-180 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[
              {
                type: 'cursor-dither',
                color: colorMode === 'auto' ? 'auto' : color,
                decay,
                motionForce,
                inversion,
                pixelSize,
                radiusPx,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <SelectControl<DitherColorMode>
        id="cursor-dither-color-mode"
        label="Dot color"
        options={COLOR_MODE_OPTIONS}
        value={colorMode}
        onChange={setColorMode}
      />
      <RangeControl
        id="cursor-dither-decay"
        label="Decay"
        min={0}
        max={1}
        step={0.05}
        value={decay}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-dither-motion-force"
        label="Motion force"
        min={0}
        max={2}
        step={0.05}
        value={motionForce}
        formatValue={(value) => value.toFixed(2)}
        onChange={setMotionForce}
      />
      <RangeControl
        id="cursor-dither-pixel-size"
        label="Pixel size"
        min={2}
        max={32}
        step={1}
        value={pixelSize}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setPixelSize}
      />
      <RangeControl
        id="cursor-dither-radius-px"
        label="Radius"
        min={10}
        max={200}
        step={5}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-dither-strength"
        label="Strength"
        min={0}
        max={1}
        step={0.05}
        value={strength}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrength}
      />

      {colorMode === 'custom' && (
        <>
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm" htmlFor="cursor-dither-color">
              Color
            </label>
            <input
              id="cursor-dither-color"
              className="web-gl-color-input h-6 w-12 cursor-pointer"
              type="color"
              value={color}
              onChange={(event) => setColor(event.currentTarget.value)}
            />
          </div>
          <RangeControl
            id="cursor-dither-inversion"
            label="Inversion"
            min={0}
            max={1}
            step={0.05}
            value={inversion}
            formatValue={(value) => value.toFixed(2)}
            onChange={setInversion}
          />
        </>
      )}
    </WebGLEffectControlsLayout>
  );
}
