'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [scale, setScale] = useState(0.1);
  const [speed, setSpeed] = useState(0.1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="min-h-140 size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill effect={[{ type: 'fill-cycle', angle, colors, scale, speed }]} />
        </WebGL>
      }
    >
      <ColorControl id="fill-cycle-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-cycle-angle"
        label="Angle"
        min={-180}
        max={180}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="fill-cycle-scale"
        label="Scale"
        min={0}
        max={8}
        step={0.05}
        value={scale}
        formatValue={(value) => value.toFixed(2)}
        onChange={setScale}
      />
      <RangeControl
        id="fill-cycle-speed"
        label="Speed"
        min={-1}
        max={1}
        step={0.01}
        value={speed}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSpeed}
      />
    </WebGLEffectControlsLayout>
  );
}
