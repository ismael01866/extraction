'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [speed, setSpeed] = useState(1);
  const [distortion, setDistortion] = useState(0.2);
  const [scale, setScale] = useState(1);
  const [seed, setSeed] = useState(0);
  const [colors, setColors] = useState(INITIAL_COLORS);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="min-h-140 size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill
            effect={[
              {
                type: 'fill-flow',
                colors,
                speed,
                distortion,
                scale,
                seed,
              },
            ]}
          />
        </WebGL>
      }
    >
      <ColorControl id="fill-flow-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-flow-distortion"
        label="Distortion"
        min={0}
        max={2}
        step={0.05}
        value={distortion}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDistortion}
      />
      <RangeControl
        id="fill-flow-scale"
        label="Scale"
        min={0.5}
        max={2}
        step={0.05}
        value={scale}
        formatValue={(value) => value.toFixed(2)}
        onChange={setScale}
      />
      <RangeControl
        id="fill-flow-seed"
        label="Seed"
        min={0}
        max={10}
        step={0.1}
        value={seed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSeed}
      />
      <RangeControl
        id="fill-flow-speed"
        label="Speed"
        min={0}
        max={4}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
    </WebGLEffectControlsLayout>
  );
}
