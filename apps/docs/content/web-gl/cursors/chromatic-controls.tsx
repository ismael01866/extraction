'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [radiusPx, setRadiusPx] = useState(100);
  const [softness, setSoftness] = useState(1);
  const [strength, setStrength] = useState(4);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="Sample with cursor chromatic effect"
            effect={[{ type: 'cursor-chromatic', radiusPx, softness, strength }]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="cursor-chromatic-radius-px"
        label="Radius"
        min={20}
        max={300}
        step={10}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-chromatic-softness"
        label="Softness"
        min={0.1}
        max={2}
        step={0.05}
        value={softness}
        formatValue={(value) => value.toFixed(2)}
        onChange={setSoftness}
      />
      <RangeControl
        id="cursor-chromatic-strength"
        label="Strength"
        min={0}
        max={24}
        step={1}
        value={strength}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
