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
  const [decay, setDecay] = useState(1);
  const [edges, setEdges] = useState<EdgeMode>('clamp');
  const [radiusPx, setRadiusPx] = useState(100);
  const [trailExpansion, setTrailExpansion] = useState(3);
  const [softness, setSoftness] = useState(1);
  const [strength, setStrength] = useState(1);
  const [thickness, setThickness] = useState(20);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full min-h-80 rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-180 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[
              {
                type: 'cursor-ripple',
                decay,
                edges,
                radiusPx,
                trailExpansion,
                softness,
                strength,
                thickness,
              },
            ]}
          />
        </WebGL>
      }
    >
      <SelectControl<EdgeMode>
        id="cursor-ripple-edges"
        label="Edges"
        options={EDGE_OPTIONS}
        value={edges}
        onChange={setEdges}
      />
      <RangeControl
        id="cursor-ripple-decay"
        label="Decay"
        min={0}
        max={1}
        step={0.01}
        value={decay}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-ripple-trail-expansion"
        label="Trail expansion"
        min={0}
        max={10}
        step={0.1}
        value={trailExpansion}
        formatValue={(value) => value.toFixed(1)}
        onChange={setTrailExpansion}
      />
      <RangeControl
        id="cursor-ripple-radius-px"
        label="Radius"
        min={10}
        max={200}
        step={5}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-ripple-softness"
        label="Softness"
        min={0.1}
        max={3}
        step={0.1}
        value={softness}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSoftness}
      />
      <RangeControl
        id="cursor-ripple-strength"
        label="Strength"
        min={0}
        max={3}
        step={0.05}
        value={strength}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrength}
      />
      <RangeControl
        id="cursor-ripple-thickness"
        label="Thickness"
        min={4}
        max={40}
        step={1}
        value={thickness}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setThickness}
      />
    </WebGLEffectControlsLayout>
  );
}
