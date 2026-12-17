export function paletteHelpers(prefix: string, index: number, cycle = false) {
  const name = (part: string) => `${prefix}${part}${index}`;
  const scaledPosition = cycle
    ? 'fract(position) * colorCount'
    : 'clamp(position, 0.0, 1.0) * max(colorCount - 1.0, 0.0)';
  const secondIndex = cycle
    ? 'mod(firstIndex + 1.0, colorCount)'
    : 'min(firstIndex + 1.0, colorCount - 1.0)';

  return /* glsl */ `
    vec3 ${name('DecodeColor')}(float packedColor) {
      return vec3(
        floor(packedColor / 65536.0),
        floor(mod(packedColor / 256.0, 256.0)),
        mod(packedColor, 256.0)
      ) / 255.0;
    }

    vec3 ${name('PickColor')}(float colorIndex) {
      if (colorIndex < 0.5) return ${name('DecodeColor')}(u_color0);
      if (colorIndex < 1.5) return ${name('DecodeColor')}(u_color1);
      if (colorIndex < 2.5) return ${name('DecodeColor')}(u_color2);
      if (colorIndex < 3.5) return ${name('DecodeColor')}(u_color3);
      if (colorIndex < 4.5) return ${name('DecodeColor')}(u_color4);
      return ${name('DecodeColor')}(u_color5);
    }

    vec3 ${name('SrgbToLinear')}(vec3 color) {
      vec3 low = color / 12.92;
      vec3 high = pow((color + 0.055) / 1.055, vec3(2.4));
      return mix(low, high, step(vec3(0.04045), color));
    }

    vec3 ${name('LinearToSrgb')}(vec3 color) {
      vec3 positive = max(color, vec3(0.0));
      vec3 low = positive * 12.92;
      vec3 high = 1.055 * pow(positive, vec3(0.41666667)) - 0.055;
      return mix(low, high, step(vec3(0.0031308), positive));
    }

    vec3 ${name('ToOklab')}(vec3 color) {
      float l = dot(color, vec3(0.41222147, 0.53633254, 0.05144599));
      float m = dot(color, vec3(0.21190350, 0.68069955, 0.10739696));
      float s = dot(color, vec3(0.08830246, 0.28171884, 0.62997870));
      vec3 roots = pow(max(vec3(l, m, s), vec3(0.0)), vec3(0.33333333));
      return vec3(
        dot(roots, vec3(0.21045426, 0.79361779, -0.00407205)),
        dot(roots, vec3(1.97799850, -2.42859221, 0.45059371)),
        dot(roots, vec3(0.02590404, 0.78277177, -0.80867577))
      );
    }

    vec3 ${name('FromOklab')}(vec3 color) {
      float l = color.x + color.y * 0.39633778 + color.z * 0.21580376;
      float m = color.x - color.y * 0.10556135 - color.z * 0.06385417;
      float s = color.x - color.y * 0.08948418 - color.z * 1.29148555;
      vec3 cubes = vec3(l * l * l, m * m * m, s * s * s);
      return max(vec3(
        dot(cubes, vec3(4.07674166, -3.30771159, 0.23096993)),
        dot(cubes, vec3(-1.26843800, 2.60975740, -0.34131940)),
        dot(cubes, vec3(-0.00419609, -0.70341861, 1.70761470))
      ), vec3(0.0));
    }

    vec3 ${name('Palette')}(float position) {
      float colorCount = max(u_colorCount, 1.0);
      float scaledPosition = ${scaledPosition};
      float firstIndex = floor(scaledPosition);
      float secondIndex = ${secondIndex};
      vec3 firstColor = ${name('ToOklab')}(
        ${name('SrgbToLinear')}(${name('PickColor')}(firstIndex))
      );
      vec3 secondColor = ${name('ToOklab')}(
        ${name('SrgbToLinear')}(${name('PickColor')}(secondIndex))
      );
      vec3 mixedColor = ${name('FromOklab')}(
        mix(firstColor, secondColor, fract(scaledPosition))
      );
      return clamp(${name('LinearToSrgb')}(mixedColor), 0.0, 1.0);
    }
  `;
}
