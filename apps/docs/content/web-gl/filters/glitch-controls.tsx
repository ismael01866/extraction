'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [bandSize, setBandSize] = useState(40);
  const [mirrorChance, setMirrorChance] = useState(0.05);
  const [pause, setPause] = useState(0.5);
  const [shift, setShift] = useState(5);
  const [speed, setSpeed] = useState(1);
  const [strength, setStrength] = useState(8);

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
                type: 'filter-glitch',
                angle,
                bandSize,
                mirrorChance,
                pause,
                shift,
                speed,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="filter-glitch-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="filter-glitch-band-size"
        label="Band size"
        min={4}
        max={64}
        step={1}
        value={bandSize}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setBandSize}
      />
      <RangeControl
        id="filter-glitch-mirror-chance"
        label="Mirror chance"
        min={0}
        max={1}
        step={0.05}
        value={mirrorChance}
        formatValue={(value) => `${Math.round(value * 100)}%`}
        onChange={setMirrorChance}
      />
      <RangeControl
        id="filter-glitch-pause"
        label="Pause"
        min={0}
        max={0.95}
        step={0.05}
        value={pause}
        formatValue={(value) => `${Math.round(value * 100)}%`}
        onChange={setPause}
      />
      <RangeControl
        id="filter-glitch-rgb-shift"
        label="Shift"
        min={0}
        max={20}
        step={0.5}
        value={shift}
        formatValue={(value) => `${value.toFixed(1)} px`}
        onChange={setShift}
      />
      <RangeControl
        id="filter-glitch-speed"
        label="Speed"
        min={0}
        max={4}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="filter-glitch-strength"
        label="Strength"
        min={0}
        max={20}
        step={1}
        value={strength}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
