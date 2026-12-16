export const SHADER_PHASE = /* glsl */ `
  const float BURST_DURATION = 1.8;
  float pause = clamp(u_pause, 0.0, 0.95);
  float period = BURST_DURATION / (1.0 - pause);
  float phase = u_speed == 0.0 ? 1.0 : mod(u_time * u_speed, period);
  float burst = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(1.0, 1.8, phase));
`;
