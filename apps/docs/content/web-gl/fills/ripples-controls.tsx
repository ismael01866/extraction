'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [centerX, setCenterX] = useState(0.5);
  const [centerY, setCenterY] = useState(0.5);
  const [scale, setScale] = useState(4);
  const [softness, setSoftness] = useState(0.01);
  const [speed, setSpeed] = useState(1);
  const [strokeTaper, setStrokeTaper] = useState(0);
  const [strokeWidth, setStrokeWidth] = useState(0.25);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="min-h-140 size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill
            effect={[
              {
                type: 'fill-ripples',
                colors,
                centerX,
                centerY,
                scale,
                softness,
                speed,
                strokeTaper,
                strokeWidth,
              },
            ]}
          />
        </WebGL>
      }
    >
      <ColorControl id="fill-ripples-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-ripples-center-x"
        label="Center X"
        min={0}
        max={1}
        step={0.01}
        value={centerX}
        formatValue={(value) => value.toFixed(2)}
        onChange={setCenterX}
      />
      <RangeControl
        id="fill-ripples-center-y"
        label="Center Y"
        min={0}
        max={1}
        step={0.01}
        value={centerY}
        formatValue={(value) => value.toFixed(2)}
        onChange={setCenterY}
      />
      <RangeControl
        id="fill-ripples-scale"
        label="Scale"
        min={1}
        max={80}
        step={1}
        value={scale}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setScale}
      />
      <RangeControl
        id="fill-ripples-softness"
        label="Softness"
        min={0}
        max={0.5}
        step={0.01}
        value={softness}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSoftness}
      />
      <RangeControl
        id="fill-ripples-speed"
        label="Speed"
        min={-3}
        max={3}
        step={0.05}
        value={speed}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSpeed}
      />
      <RangeControl
        id="fill-ripples-stroke-width"
        label="Stroke width"
        min={0}
        max={0.5}
        step={0.01}
        value={strokeWidth}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrokeWidth}
      />
      <RangeControl
        id="fill-ripples-stroke-taper"
        label="Stroke taper"
        min={0}
        max={1}
        step={0.05}
        value={strokeTaper}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrokeTaper}
      />
    </WebGLEffectControlsLayout>
  );
}
