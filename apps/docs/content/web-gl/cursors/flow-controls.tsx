'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [decay, setDecay] = useState(0.9);
  const [radiusPx, setRadiusPx] = useState(50);
  const [strength, setStrength] = useState(1);
  const [trailSpread, setTrailSpread] = useState(2);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="Sample with cursor flow effect"
            effect={[{ type: 'cursor-flow', colors, decay, radiusPx, strength, trailSpread }]}
          />
        </WebGL>
      }
    >
      <ColorControl id="cursor-flow-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="cursor-flow-decay"
        label="Decay"
        min={0}
        max={3}
        step={0.05}
        value={decay}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-flow-trail-spread"
        label="Trail spread"
        min={0}
        max={20}
        step={0.5}
        value={trailSpread}
        formatValue={(value) => value.toFixed(1)}
        onChange={setTrailSpread}
      />
      <RangeControl
        id="cursor-flow-radius-px"
        label="Radius"
        min={20}
        max={300}
        step={10}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-flow-strength"
        label="Strength"
        min={0}
        max={3}
        step={0.05}
        value={strength}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
