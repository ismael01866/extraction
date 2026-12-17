'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [balance, setBalance] = useState(0.5);
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [contrast, setContrast] = useState(1);
  const [scale, setScale] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [warp, setWarp] = useState(0.5);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="min-h-140 size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Fill
            effect={[
              { type: 'fill-plasma', balance, colors, contrast, scale, intensity, speed, warp },
            ]}
          />
        </WebGL>
      }
    >
      <ColorControl id="fill-plasma-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="fill-plasma-balance"
        label="Balance"
        min={0}
        max={1}
        step={0.01}
        value={balance}
        formatValue={(value) => value.toFixed(2)}
        onChange={setBalance}
      />
      <RangeControl
        id="fill-plasma-contrast"
        label="Contrast"
        min={0}
        max={3}
        step={0.1}
        value={contrast}
        formatValue={(value) => value.toFixed(1)}
        onChange={setContrast}
      />
      <RangeControl
        id="fill-plasma-intensity"
        label="Intensity"
        min={0.1}
        max={3}
        step={0.1}
        value={intensity}
        formatValue={(value) => value.toFixed(2)}
        onChange={setIntensity}
      />
      <RangeControl
        id="fill-plasma-scale"
        label="Scale"
        min={0.1}
        max={4}
        step={0.1}
        value={scale}
        formatValue={(value) => value.toFixed(1)}
        onChange={setScale}
      />
      <RangeControl
        id="fill-plasma-speed"
        label="Speed"
        min={0}
        max={5}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="fill-plasma-warp"
        label="Warp"
        min={0}
        max={1}
        step={0.01}
        value={warp}
        formatValue={(value) => value.toFixed(2)}
        onChange={setWarp}
      />
    </WebGLEffectControlsLayout>
  );
}
