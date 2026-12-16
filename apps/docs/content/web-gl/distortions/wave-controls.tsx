'use client';

import { useState } from 'react';

import { RangeControl, SelectControl, WebGLEffectControlsLayout } from '@/app/components';

import { WebGL } from 'extraction-ui';

const WAVEFORM_OPTIONS = [
  { value: 'sine', label: 'Sine' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'square', label: 'Square' },
  { value: 'sawtooth', label: 'Sawtooth' },
  { value: 'bounce', label: 'Bounce' },
] as const;
type Waveform = (typeof WAVEFORM_OPTIONS)[number]['value'];

export function Controls() {
  const [angle, setAngle] = useState(0);
  const [waveFrequency, setWaveFrequency] = useState(2);
  const [speed, setSpeed] = useState(1);
  const [strength, setStrength] = useState(0.2);
  const [waveform, setWaveform] = useState<Waveform>('sine');

  return (
    <WebGLEffectControlsLayout
      preview={
        <WebGL className="size-full rounded-md">
          <WebGL.Canvas />
          <WebGL.Image
            className="min-h-180 h-full rounded-md"
            src="/images/assets/sample-2.webp"
            alt="Sample image with a wave distortion"
            effect={[{ type: 'distortion-wave', angle, waveFrequency, speed, strength, waveform }]}
          />
        </WebGL>
      }
    >
      <SelectControl<Waveform>
        id="distortion-wave-waveform"
        name="waveform"
        label="Waveform"
        options={WAVEFORM_OPTIONS}
        value={waveform}
        onChange={setWaveform}
      />
      <RangeControl
        id="distortion-wave-angle"
        label="Angle"
        min={0}
        max={360}
        step={1}
        value={angle}
        formatValue={(value) => `${Math.round(value)}°`}
        onChange={setAngle}
      />
      <RangeControl
        id="distortion-wave-frequency"
        label="Wave frequency"
        min={0.1}
        max={10}
        step={0.1}
        value={waveFrequency}
        formatValue={(value) => value.toFixed(1)}
        onChange={setWaveFrequency}
      />
      <RangeControl
        id="distortion-wave-speed"
        label="Speed"
        min={0}
        max={5}
        step={0.1}
        value={speed}
        formatValue={(value) => value.toFixed(1)}
        onChange={setSpeed}
      />
      <RangeControl
        id="distortion-wave-strength"
        label="Strength"
        min={0}
        max={1}
        step={0.01}
        value={strength}
        formatValue={(value) => value.toFixed(2)}
        onChange={setStrength}
      />
    </WebGLEffectControlsLayout>
  );
}
