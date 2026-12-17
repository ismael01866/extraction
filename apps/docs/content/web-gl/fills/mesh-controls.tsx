'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [distortion, setDistortion] = useState(0.55);
  const [scale, setScale] = useState(1);
  const [seed, setSeed] = useState(0);
  const [smoothness, setSmoothness] = useState(1.2);
  const [speed, setSpeed] = useState(0.7);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="min-h-140 size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill
            effect={[{ type: 'fill-mesh', colors, distortion, scale, seed, smoothness, speed }]}
          />
        </WebGL>
      }
    >
      <ColorControl id="fill-mesh-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-mesh-distortion"
        label="Distortion"
        min={0}
        max={2}
        step={0.05}
        value={distortion}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDistortion}
      />
      <RangeControl
        id="fill-mesh-scale"
        label="Scale"
        min={0.5}
        max={2.5}
        step={0.05}
        value={scale}
        formatValue={(value) => value.toFixed(2)}
        onChange={setScale}
      />
      <RangeControl
        id="fill-mesh-seed"
        label="Seed"
        min={0}
        max={10}
        step={0.1}
        value={seed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSeed}
      />
      <RangeControl
        id="fill-mesh-smoothness"
        label="Smoothness"
        min={0.5}
        max={2.5}
        step={0.05}
        value={smoothness}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSmoothness}
      />
      <RangeControl
        id="fill-mesh-speed"
        label="Speed"
        min={0}
        max={3}
        step={0.05}
        value={speed}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSpeed}
      />
    </WebGLEffectControlsLayout>
  );
}
