'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [angle, setAngle] = useState(45);
  const [offset, setOffset] = useState(0);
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
                type: 'fill-stripes',
                colors,
                angle,
                offset,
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
      <ColorControl id="fill-stripes-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-stripes-angle"
        label="Angle"
        min={-180}
        max={180}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="fill-stripes-offset"
        label="Offset"
        min={-1}
        max={1}
        step={0.01}
        value={offset}
        formatValue={(value) => value.toFixed(2)}
        onChange={setOffset}
      />
      <RangeControl
        id="fill-stripes-scale"
        label="Scale"
        min={1}
        max={30}
        step={1}
        value={scale}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setScale}
      />
      <RangeControl
        id="fill-stripes-softness"
        label="Softness"
        min={0}
        max={0.5}
        step={0.01}
        value={softness}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSoftness}
      />
      <RangeControl
        id="fill-stripes-speed"
        label="Speed"
        min={-3}
        max={3}
        step={0.05}
        value={speed}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSpeed}
      />
      <RangeControl
        id="fill-stripes-stroke-width"
        label="Stroke width"
        min={0}
        max={0.5}
        step={0.01}
        value={strokeWidth}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrokeWidth}
      />
      <RangeControl
        id="fill-stripes-stroke-taper"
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
