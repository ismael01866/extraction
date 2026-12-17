export function valueNoiseHelpers(prefix: string, index: number) {
  const hash = `${prefix}Hash${index}`;
  const noise = `${prefix}Noise${index}`;

  return /* glsl */ `
    float ${hash}(vec2 point) {
      vec2 value = fract(point * vec2(123.34, 456.21));
      value += dot(value, value + 45.32);
      return fract(value.x * value.y);
    }

    float ${noise}(vec2 point) {
      vec2 cell = floor(point);
      vec2 blend = fract(point);
      blend = blend * blend * (3.0 - 2.0 * blend);
      float lower = mix(
        ${hash}(cell),
        ${hash}(cell + vec2(1.0, 0.0)),
        blend.x
      );
      float upper = mix(
        ${hash}(cell + vec2(0.0, 1.0)),
        ${hash}(cell + vec2(1.0, 1.0)),
        blend.x
      );
      return mix(lower, upper, blend.y);
    }
  `;
}
