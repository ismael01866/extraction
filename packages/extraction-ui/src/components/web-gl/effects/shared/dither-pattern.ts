export const createDitherThresholdHelper = (index: number) => /* glsl */ `
  float ditherThreshold${index}(vec2 cell, float matrixSize) {
    vec2 pattern = mod(floor(cell), matrixSize);
    vec2 halfPattern = floor(pattern * 0.5);
    vec2 quarterPattern = floor(halfPattern * 0.5);
    float lowOrder = fract(pattern.x * 0.5 + pattern.y * pattern.y * 0.75);
    float midOrder = fract(halfPattern.x * 0.5 + halfPattern.y * halfPattern.y * 0.75);
    float highOrder = fract(quarterPattern.x * 0.5 + quarterPattern.y * quarterPattern.y * 0.75);

    float threshold = lowOrder;
    if (matrixSize >= 3.0 && matrixSize < 6.0) {
      threshold = midOrder * 0.25 + lowOrder;
    } else if (matrixSize >= 6.0) {
      threshold = highOrder * 0.0625 + midOrder * 0.25 + lowOrder;
    }

    return threshold;
  }
`;
