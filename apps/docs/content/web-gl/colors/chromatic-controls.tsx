'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [strength, setStrength] = useState(4);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL>
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="Sample with chromatic effect"
            effect={[
              {
                type: 'color-chromatic',
                angle,
                speed,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="color-chromatic-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${value}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="color-chromatic-speed"
        label="Speed"
        min={0}
        max={4}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="color-chromatic-strength"
        label="Strength"
        min={0}
        max={24}
        step={1}
        value={strength}
        formatValue={(value) => `${value}`}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
