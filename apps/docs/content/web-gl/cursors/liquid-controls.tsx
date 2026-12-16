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
  const [decay, setDecay] = useState(0.9);
  const [edges, setEdges] = useState<EdgeMode>('clamp');
  const [trailExpansion, setTrailExpansion] = useState(10);
  const [radiusPercent, setRadiusPercent] = useState(100);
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
              { type: 'cursor-liquid', decay, edges, radiusPercent, trailExpansion, strength },
            ]}
          />
        </WebGL>
      }
    >
      <SelectControl<EdgeMode>
        id="cursor-liquid-edges"
        label="Edges"
        options={EDGE_OPTIONS}
        value={edges}
        onChange={setEdges}
      />
      <RangeControl
        id="cursor-liquid-decay"
        label="Decay"
        min={0}
        max={3}
        step={0.05}
        value={decay}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-liquid-trail-expansion"
        label="Trail expansion"
        min={0}
        max={20}
        step={0.5}
        value={trailExpansion}
        formatValue={(value) => value.toFixed(1)}
        onChange={setTrailExpansion}
      />
      <RangeControl
        id="cursor-liquid-radius-percent"
        label="Radius"
        min={20}
        max={200}
        step={5}
        value={radiusPercent}
        formatValue={(value) => `${Math.round(value)}%`}
        onChange={setRadiusPercent}
      />
      <RangeControl
        id="cursor-liquid-strength"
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
