'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [contrast, setContrast] = useState(1);
  const [pixelSize, setPixelSize] = useState(4);
  const [radiusPx, setRadiusPx] = useState(100);
  const [softness, setSoftness] = useState(1);
  const [strength, setStrength] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full min-h-80 rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[
              {
                type: 'cursor-halftone',
                angle,
                contrast,
                pixelSize,
                radiusPx,
                softness,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="cursor-halftone-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="cursor-halftone-contrast"
        label="Contrast"
        min={0}
        max={2}
        step={0.05}
        value={contrast}
        formatValue={(value) => value.toFixed(2)}
        onChange={setContrast}
      />
      <RangeControl
        id="cursor-halftone-pixel-size"
        label="Pixel size"
        min={2}
        max={32}
        step={1}
        value={pixelSize}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setPixelSize}
      />
      <RangeControl
        id="cursor-halftone-radius-px"
        label="Radius"
        min={10}
        max={200}
        step={5}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-halftone-softness"
        label="Softness"
        min={0.1}
        max={2}
        step={0.1}
        value={softness}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSoftness}
      />
      <RangeControl
        id="cursor-halftone-strength"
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
