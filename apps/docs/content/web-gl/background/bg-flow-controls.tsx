'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function BgFlowControls() {
  const [speed, setSpeed] = useState(1);
  const [distortion, setDistortion] = useState(0.5);
  const [seed, setSeed] = useState(0);
  const [colors, setColors] = useState(INITIAL_COLORS);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full min-h-80 rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill
            effect={[
              {
                type: 'bg-flow',
                colors,
                speed,
                distortion,
                seed,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="bg-flow-speed"
        label="Speed"
        min={0}
        max={4}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="bg-flow-distortion"
        label="Distortion"
        min={0}
        max={2}
        step={0.05}
        value={distortion}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDistortion}
      />
      <RangeControl
        id="bg-flow-seed"
        label="Seed"
        min={0}
        max={10}
        step={0.1}
        value={seed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSeed}
      />

      <ColorControl id="bg-flow-colors" value={colors} onChange={setColors} />
    </WebGLEffectControlsLayout>
  );
}
