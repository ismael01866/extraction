'use client';

import { useState } from 'react';

import { RangeControl, SelectControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const EDGE_OPTIONS = [
  { value: 'clamp', label: 'Clamp' },
  { value: 'wrap', label: 'Wrap' },
  { value: 'mirror', label: 'Mirror' },
] as const;
type EdgeMode = (typeof EDGE_OPTIONS)[number]['value'];

export function Controls() {
  const [edges, setEdges] = useState<EdgeMode>('clamp');
  const [magnification, setMagnification] = useState(1.2);
  const [radiusPx, setRadiusPx] = useState(100);
  const [softness, setSoftness] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full min-h-80 rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[{ type: 'cursor-lens', edges, magnification, radiusPx, softness }]}
          />
        </WebGL>
      }
    >
      <SelectControl<EdgeMode>
        id="cursor-lens-edges"
        label="Edges"
        options={EDGE_OPTIONS}
        value={edges}
        onChange={setEdges}
      />
      <RangeControl
        id="cursor-lens-magnification"
        label="Magnification"
        min={1}
        max={3}
        step={0.05}
        value={magnification}
        formatValue={(value) => `${value.toFixed(2)}×`}
        onChange={setMagnification}
      />
      <RangeControl
        id="cursor-lens-radius-px"
        label="Radius"
        min={10}
        max={300}
        step={5}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-lens-softness"
        label="Softness"
        min={0.1}
        max={2}
        step={0.1}
        value={softness}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSoftness}
      />
    </WebGLEffectControlsLayout>
  );
}
