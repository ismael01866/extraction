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
  const [edges, setEdges] = useState<EdgeMode>('mirror');
  const [radiusPx, setRadiusPx] = useState(100);
  const [seed, setSeed] = useState(0);
  const [refraction, setRefraction] = useState(2);
  const [shardCount, setShardCount] = useState(16);
  const [strength, setStrength] = useState(1);

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-140 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="Sample with cursor shatter effect"
            effect={[
              {
                type: 'cursor-shatter',
                decay,
                edges,
                radiusPx,
                seed,
                refraction,
                shardCount,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <SelectControl<EdgeMode>
        id="cursor-shatter-edges"
        label="Edges"
        options={EDGE_OPTIONS}
        value={edges}
        onChange={setEdges}
      />
      <RangeControl
        id="cursor-shatter-decay"
        label="Decay"
        min={0.1}
        max={10}
        step={0.1}
        value={decay}
        formatValue={(value) => value.toFixed(1)}
        onChange={setDecay}
      />
      <RangeControl
        id="cursor-shatter-radius-px"
        label="Radius"
        min={20}
        max={400}
        step={10}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-shatter-seed"
        label="Seed"
        min={0}
        max={50}
        step={1}
        value={seed}
        formatValue={(value) => `${Math.round(value)}`}
        onChange={setSeed}
      />
      <RangeControl
        id="cursor-shatter-shard-count"
        label="Shard count"
        min={8}
        max={32}
        step={4}
        value={shardCount}
        formatValue={(value) => `${Math.round(value)}`}
        onChange={setShardCount}
      />
      <RangeControl
        id="cursor-shatter-strength"
        label="Strength"
        min={0}
        max={20}
        step={1}
        value={strength}
        formatValue={(value) => value.toFixed(0)}
        onChange={setStrength}
      />
      <RangeControl
        id="cursor-shatter-refraction"
        label="Refraction"
        min={0}
        max={10}
        step={0.1}
        value={refraction}
        formatValue={(value) => value.toFixed(1)}
        onChange={setRefraction}
      />
    </WebGLEffectControlsLayout>
  );
}
