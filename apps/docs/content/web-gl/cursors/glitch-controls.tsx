'use client';

import { useState } from 'react';

import { RangeControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [bandSize, setBandSize] = useState(40);
  const [pause, setPause] = useState(0.5);
  const [radiusPx, setRadiusPx] = useState(100);
  const [shift, setShift] = useState(5);
  const [softness, setSoftness] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [strength, setStrength] = useState(8);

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
                type: 'cursor-glitch',
                angle,
                bandSize,
                pause,
                radiusPx,
                shift,
                softness,
                speed,
                strength,
              },
            ]}
          />
        </WebGL>
      }
    >
      <RangeControl
        id="cursor-glitch-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="cursor-glitch-band-size"
        label="Band size"
        min={4}
        max={64}
        step={1}
        value={bandSize}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setBandSize}
      />
      <RangeControl
        id="cursor-glitch-pause"
        label="Pause"
        min={0}
        max={0.95}
        step={0.05}
        value={pause}
        formatValue={(value) => `${Math.round(value * 100)}%`}
        onChange={setPause}
      />
      <RangeControl
        id="cursor-glitch-radius-px"
        label="Radius"
        min={20}
        max={300}
        step={5}
        value={radiusPx}
        formatValue={(value) => `${Math.round(value)} px`}
        onChange={setRadiusPx}
      />
      <RangeControl
        id="cursor-glitch-rgb-shift"
        label="Shift"
        min={0}
        max={20}
        step={0.5}
        value={shift}
        formatValue={(value) => `${value.toFixed(1)} px`}
        onChange={setShift}
      />
      <RangeControl
        id="cursor-glitch-softness"
        label="Softness"
        min={0.1}
        max={2}
        step={0.1}
        value={softness}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSoftness}
      />
      <RangeControl
        id="cursor-glitch-speed"
        label="Speed"
        min={0}
        max={4}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="cursor-glitch-strength"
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
