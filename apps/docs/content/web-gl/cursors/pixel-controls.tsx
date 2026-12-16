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
  const [gridSize, setGridSize] = useState(12);
  const [influenceRadius, setInfluenceRadius] = useState(4);
  const [strength, setStrength] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full min-h-80 rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-180 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="sample"
            effect={[{ type: 'cursor-pixel', decay, edges, gridSize, influenceRadius, strength }]}
          />
        </WebGL>
      }
    >
      <SelectControl<EdgeMode>
        id="cursor-pixel-edges"
        label="Edges"
        options={EDGE_OPTIONS}
        value={edges}
        onChange={setEdges}
      />
      <RangeControl
        id="cursor-pixel-decay"
        label="Decay"
        min={0}
        max={1}
        step={0.01}
        value={decay}
        formatValue={(value) => value.toFixed(2)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-pixel-grid-size"
        label="Grid size"
        min={8}
        max={64}
        step={1}
        value={gridSize}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setGridSize}
      />
      <RangeControl
        id="cursor-pixel-influence-radius-cells"
        label="Influence radius"
        min={1}
        max={32}
        step={1}
        value={influenceRadius}
        formatValue={(value) => Math.round(value).toString()}
        onChange={setInfluenceRadius}
      />
      <RangeControl
        id="cursor-pixel-strength"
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
