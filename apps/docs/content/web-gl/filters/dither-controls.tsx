'use client';

import { useState } from 'react';

import { ColorControl, RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const INITIAL_COLORS = ['#000000', '#ffffff'];

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [bloom, setBloom] = useState(0.5);
  const [contrast, setContrast] = useState(1.2);
  const [detail, setDetail] = useState(0.5);
  const [quantizationLevels, setQuantizationLevels] = useState(8);
  const [matrixSize, setMatrixSize] = useState(4);
  const [pixelSize, setPixelSize] = useState(2);
  const [strength, setStrength] = useState(1);
  const [colors, setColors] = useState(INITIAL_COLORS);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[
              {
                type: 'filter-dither',
                angle,
                bloom,
                colors,
                contrast,
                detail,
                quantizationLevels,
                matrixSize,
                pixelSize,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <ColorControl id="filter-dither-colors" value={colors} onChange={setColors} />
      <RangeControl
        id="filter-dither-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="filter-dither-bloom"
        label="Bloom"
        min={0}
        max={1}
        step={0.05}
        value={bloom}
        formatValue={(value) => value.toFixed(2)}
        onChange={setBloom}
      />
      <RangeControl
        id="filter-dither-contrast"
        label="Contrast"
        min={0}
        max={2}
        step={0.05}
        value={contrast}
        formatValue={(value) => value.toFixed(2)}
        onChange={setContrast}
      />
      <RangeControl
        id="filter-dither-detail"
        label="Detail"
        min={0}
        max={1}
        step={0.05}
        value={detail}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDetail}
      />
      <RangeControl
        id="filter-dither-quantization-levels"
        label="Quantization levels"
        min={2}
        max={16}
        step={1}
        value={quantizationLevels}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setQuantizationLevels}
      />
      <RangeControl
        id="filter-dither-matrix-size"
        label="Matrix size"
        min={2}
        max={8}
        step={1}
        value={matrixSize}
        formatValue={(value) => (value < 3 ? '2 × 2' : value < 6 ? '4 × 4' : '8 × 8')}
        onChange={setMatrixSize}
      />
      <RangeControl
        id="filter-dither-pixel-size"
        label="Pixel size"
        min={2}
        max={32}
        step={1}
        value={pixelSize}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setPixelSize}
      />
      <RangeControl
        id="filter-dither-strength"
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
