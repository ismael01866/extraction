'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [dotFrequency, setDotFrequency] = useState(100);
  const [angle, setAngle] = useState(0);
  const [contrast, setContrast] = useState(1);
  const [strength, setStrength] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-180 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[
              {
                type: 'filter-halftone',
                dotFrequency,
                angle,
                contrast,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="filter-halftone-dot-frequency"
        label="Dot frequency"
        min={10}
        max={300}
        step={1}
        value={dotFrequency}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setDotFrequency}
      />
      <RangeControl
        id="filter-halftone-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="filter-halftone-contrast"
        label="Contrast"
        min={0}
        max={2}
        step={0.05}
        value={contrast}
        formatValue={(value) => value.toFixed(2)}
        onChange={setContrast}
      />
      <RangeControl
        id="filter-halftone-strength"
        label="Strength"
        min={0}
        max={1}
        step={0.05}
        value={strength}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
