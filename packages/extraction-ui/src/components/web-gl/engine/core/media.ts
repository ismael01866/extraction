import { Mesh, Plane, Program, Texture } from 'ogl';
import type { Renderer, Transform } from 'ogl';

import { composeProgram } from '../shaders/compose';
import { WEB_GL_STATE_ATTRIBUTE } from '../shared/constants';
import type {
  FramePointer,
  MediaLayer,
  MediaLayout,
  ResolvedEffect,
  SharedUniforms,
} from '../shared/types';
import { getContainerLayout, getImageLayout, uniformName } from '../shared/utils';

type PixelField = {
  gridSize: number;
  data: Float32Array;
  texture: Texture;
  uploaded: boolean;
  radius: number;
  decay: number;
  previousX: number;
  previousY: number;
  wasHovering: boolean;
};

type FlowField = {
  gridSize: number;
  data: Float32Array;
  tempData: Float32Array;
  texture: Texture;
  uploaded: boolean;
  radiusPx: number;
  decay: number;
  strength: number;
  trailSpread: number;
  previousX: number;
  previousY: number;
  velocityX: number;
  velocityY: number;
  wasHovering: boolean;
};

type ShatterField = {
  data: Float32Array;
  texture: Texture;
  uploaded: boolean;
  seed: number;
  shardCount: number;
  radiusPx: number;
  decay: number;
  strength: number;
  previousX: number;
  previousY: number;
  wasHovering: boolean;
};

const FLOW_FIELD_GRID_SIZE = 128;
const MAX_SHATTER_SHARD_COUNT = 32;

function shatterRandom(seed: number) {
  const value = Math.sin(seed) * 10000;
  return value - Math.floor(value);
}

function populateShatterSites(data: Float32Array, seed: number, shardCount: number) {
  for (let index = 0; index < MAX_SHATTER_SHARD_COUNT; index += 1) {
    const dataIndex = index * 4;
    data[dataIndex] = index < shardCount ? shatterRandom(seed + index * 2) : 0;
    data[dataIndex + 1] = index < shardCount ? shatterRandom(seed + index * 2 + 1) : 0;
    data[dataIndex + 2] = 0;
    data[dataIndex + 3] = 0;
  }
}

function createEffectUniforms(uniforms: Record<string, { value: number }>) {
  return Object.fromEntries(
    Object.entries(uniforms).map(([name, uniform]) => [name, { value: uniform.value }]),
  );
}

function applyLayout(program: Program, mesh: Mesh, layout: MediaLayout) {
  mesh.scale.set(layout.width, layout.height, 1);
  mesh.position.set(layout.positionX, layout.positionY, 0);

  program.uniforms.u_origin.value = [layout.positionX, layout.positionY];
  program.uniforms.u_size.value = [layout.width, layout.height];
  program.uniforms.u_uvScale.value = [layout.uvScaleX, layout.uvScaleY];
  program.uniforms.u_opacity.value = layout.opacity;
  program.uniforms.u_radius.value = layout.radius;
}

function updateEffectUniforms(program: Program, effects: ResolvedEffect[]) {
  effects.forEach((effect, index) => {
    Object.entries(effect.options).forEach(([name, value]) => {
      const uniform = program.uniforms[uniformName(index, name)];
      if (uniform) uniform.value = value;
    });
  });
}

function getPixelPointer(pointer: FramePointer, layout: MediaLayout, gridSize: number) {
  const layoutWidth = Math.max(layout.width, 1);
  const layoutHeight = Math.max(layout.height, 1);
  const localX = (pointer.x - layout.positionX) / layoutWidth + 0.5;
  const localY = (pointer.y - layout.positionY) / layoutHeight + 0.5;
  const pointerX = (localX - 0.5) * layout.uvScaleX + 0.5;
  const pointerY = (localY - 0.5) * layout.uvScaleY + 0.5;
  const hovering =
    pointer.active &&
    localX >= 0 &&
    localX <= 1 &&
    localY >= 0 &&
    localY <= 1 &&
    pointerX >= 0 &&
    pointerX <= 1 &&
    pointerY >= 0 &&
    pointerY <= 1;

  return {
    hovering,
    pointerX,
    pointerY,
    cursorColumn: pointerX * gridSize,
    cursorRow: pointerY * gridSize,
  };
}

export function createTextureMediaLayer({
  effects,
  element,
  getLayout,
  refreshTexture,
  renderer,
  scene,
  shared,
  procedural = false,
  textureSource,
  source,
}: {
  effects: ResolvedEffect[];
  element: HTMLElement;
  getLayout: () => MediaLayout | null;
  refreshTexture?: () => void;
  renderer: Renderer;
  scene: Transform;
  shared: SharedUniforms;
  procedural?: boolean;
  textureSource: HTMLImageElement | HTMLCanvasElement;
  source: string;
}): MediaLayer | null {
  const layout = getLayout();
  if (!layout) return null;

  const gl = renderer.gl;
  if (!gl) throw new Error('WebGL is not available');

  let texture: Texture | undefined;
  let program: Program | undefined;
  let geometry: Plane | undefined;
  let mesh: Mesh | undefined;
  let pixelField: PixelField | null = null;
  let flowField: FlowField | null = null;
  let shatterField: ShatterField | null = null;
  let currentLayout = layout;
  let disposed = false;

  const createPixelField = (effect: ResolvedEffect) => {
    const gridSize = Math.max(1, Math.round(effect.options.gridSize));
    const data = new Float32Array(gridSize * gridSize * 4);
    const internalFormat = renderer.isWebgl2 ? (gl as WebGL2RenderingContext).RGBA32F : gl.RGBA;
    const fieldTexture = new Texture(gl, {
      image: data,
      width: gridSize,
      height: gridSize,
      type: gl.FLOAT,
      format: gl.RGBA,
      internalFormat,
      minFilter: gl.NEAREST,
      magFilter: gl.NEAREST,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
      generateMipmaps: false,
      flipY: false,
    });
    fieldTexture.needsUpdate = true;

    const field = {
      gridSize,
      data,
      texture: fieldTexture,
      uploaded: false,
      radius: effect.options.radius,
      decay: effect.options.decay,
      previousX: 0,
      previousY: 0,
      wasHovering: false,
    };
    fieldTexture.onUpdate = () => {
      field.uploaded = true;
    };

    return field;
  };

  const createFlowField = (effect: ResolvedEffect) => {
    const gridSize = FLOW_FIELD_GRID_SIZE;
    const data = new Float32Array(gridSize * gridSize * 4);
    const tempData = new Float32Array(gridSize * gridSize * 4);
    const internalFormat = renderer.isWebgl2 ? (gl as WebGL2RenderingContext).RGBA32F : gl.RGBA;
    const fieldTexture = new Texture(gl, {
      image: data,
      width: gridSize,
      height: gridSize,
      type: gl.FLOAT,
      format: gl.RGBA,
      internalFormat,
      minFilter: gl.NEAREST,
      magFilter: gl.NEAREST,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
      generateMipmaps: false,
      flipY: false,
    });
    fieldTexture.needsUpdate = true;

    const field: FlowField = {
      gridSize,
      data,
      tempData,
      texture: fieldTexture,
      uploaded: false,
      radiusPx: effect.options.radiusPx,
      decay: effect.options.decay,
      strength: effect.options.strength,
      trailSpread: effect.options.trailSpread,
      previousX: 0,
      previousY: 0,
      velocityX: 0,
      velocityY: 0,
      wasHovering: false,
    };
    fieldTexture.onUpdate = () => {
      field.uploaded = true;
    };

    return field;
  };

  const createShatterField = (effect: ResolvedEffect) => {
    const data = new Float32Array(MAX_SHATTER_SHARD_COUNT * 4);
    const seed = effect.options.seed;
    const shardCount = effect.options.shardCount;
    populateShatterSites(data, seed, shardCount);
    const internalFormat = renderer.isWebgl2 ? (gl as WebGL2RenderingContext).RGBA32F : gl.RGBA;
    const fieldTexture = new Texture(gl, {
      image: data,
      width: MAX_SHATTER_SHARD_COUNT,
      height: 1,
      type: gl.FLOAT,
      format: gl.RGBA,
      internalFormat,
      minFilter: gl.NEAREST,
      magFilter: gl.NEAREST,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
      generateMipmaps: false,
      flipY: false,
    });
    fieldTexture.needsUpdate = true;

    const field: ShatterField = {
      data,
      texture: fieldTexture,
      uploaded: false,
      seed,
      shardCount,
      radiusPx: effect.options.radiusPx,
      decay: effect.options.decay,
      strength: effect.options.strength,
      previousX: 0,
      previousY: 0,
      wasHovering: false,
    };
    fieldTexture.onUpdate = () => {
      field.uploaded = true;
    };

    return field;
  };

  const uploadPixelField = (field: PixelField) => {
    if (!field.uploaded) {
      field.texture.needsUpdate = true;
      return;
    }

    gl.renderer.activeTexture(0);
    field.texture.bind();
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      field.gridSize,
      field.gridSize,
      gl.RGBA,
      gl.FLOAT,
      field.data,
    );
  };

  const uploadFlowField = (field: FlowField) => {
    if (!field.uploaded) {
      field.texture.needsUpdate = true;
      return;
    }

    gl.renderer.activeTexture(0);
    field.texture.bind();
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      field.gridSize,
      field.gridSize,
      gl.RGBA,
      gl.FLOAT,
      field.data,
    );
  };

  const uploadShatterField = (field: ShatterField) => {
    if (!field.uploaded) {
      field.texture.needsUpdate = true;
      return;
    }

    gl.renderer.activeTexture(0);
    field.texture.bind();
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      MAX_SHATTER_SHARD_COUNT,
      1,
      gl.RGBA,
      gl.FLOAT,
      field.data,
    );
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    mesh?.setParent(null);
    geometry?.remove();
    program?.remove();
    if (texture) gl.deleteTexture(texture.texture);
    if (pixelField) gl.deleteTexture(pixelField.texture.texture);
    if (flowField) gl.deleteTexture(flowField.texture.texture);
    if (shatterField) gl.deleteTexture(shatterField.texture.texture);
    element.removeAttribute(WEB_GL_STATE_ATTRIBUTE);
  };

  try {
    const pixelEffect = effects.find((effect) => effect.id === 'cursor-pixel');
    if (pixelEffect) pixelField = createPixelField(pixelEffect);
    const flowEffect = effects.find((effect) => effect.definition.usesFlowField);
    if (flowEffect) flowField = createFlowField(flowEffect);
    const shatterEffect = effects.find((effect) => effect.definition.usesShatterField);
    if (shatterEffect) shatterField = createShatterField(shatterEffect);

    const mediaTexture = new Texture(gl, {
      image: textureSource,
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
    });
    texture = mediaTexture;

    const { vertex, fragment, uniforms: effectUniforms } = composeProgram(effects);
    const mediaProgram = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        ...shared,
        u_mediaKind: {
          value: procedural ? 1 : 0,
        },
        t_map: {
          value: mediaTexture,
        },
        ...(pixelField
          ? {
              u_pixelGrid: {
                value: pixelField.texture,
              },
            }
          : {}),
        ...(flowField
          ? {
              u_flowGrid: {
                value: flowField.texture,
              },
            }
          : {}),
        ...(shatterField
          ? {
              u_shatterGrid: {
                value: shatterField.texture,
              },
            }
          : {}),
        u_origin: {
          value: [layout.positionX, layout.positionY],
        },
        u_size: {
          value: [layout.width, layout.height],
        },
        u_uvScale: {
          value: [layout.uvScaleX, layout.uvScaleY],
        },
        u_opacity: {
          value: layout.opacity,
        },
        u_radius: {
          value: layout.radius,
        },
        ...createEffectUniforms(effectUniforms),
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    program = mediaProgram;

    const mediaGeometry = new Plane(gl);
    geometry = mediaGeometry;
    const mediaMesh = new Mesh(gl, { geometry: mediaGeometry, program: mediaProgram });
    mesh = mediaMesh;
    mediaMesh.frustumCulled = false;
    mediaMesh.scale.set(layout.width, layout.height, 1);
    mediaMesh.position.set(layout.positionX, layout.positionY, 0);
    mediaMesh.setParent(scene);

    const updateLayout = () => {
      refreshTexture?.();
      if (refreshTexture) mediaTexture.needsUpdate = true;

      const nextLayout = getLayout();
      if (!nextLayout) return;

      currentLayout = nextLayout;
      if (pixelField) pixelField.wasHovering = false;
      if (flowField) flowField.wasHovering = false;
      if (shatterField) shatterField.wasHovering = false;
      applyLayout(mediaProgram, mediaMesh, nextLayout);
    };

    const updateEffects = (nextEffects: ResolvedEffect[]) => {
      updateEffectUniforms(mediaProgram, nextEffects);

      const nextFlowEffect = nextEffects.find((effect) => effect.definition.usesFlowField);
      if (nextFlowEffect && flowField) {
        flowField.radiusPx = nextFlowEffect.options.radiusPx;
        flowField.decay = nextFlowEffect.options.decay;
        flowField.strength = nextFlowEffect.options.strength;
        flowField.trailSpread = nextFlowEffect.options.trailSpread;
      }

      const nextShatterEffect = nextEffects.find(
        (effect) => effect.definition.usesShatterField,
      );
      if (nextShatterEffect && shatterField) {
        const nextSeed = nextShatterEffect.options.seed;
        const nextShardCount = Math.max(
          1,
          Math.min(MAX_SHATTER_SHARD_COUNT, Math.round(nextShatterEffect.options.shardCount)),
        );
        if (nextSeed !== shatterField.seed || nextShardCount !== shatterField.shardCount) {
          shatterField.seed = nextSeed;
          populateShatterSites(shatterField.data, nextSeed, nextShardCount);
          uploadShatterField(shatterField);
        }
        shatterField.shardCount = nextShardCount;
        shatterField.radiusPx = nextShatterEffect.options.radiusPx;
        shatterField.decay = nextShatterEffect.options.decay;
        shatterField.strength = nextShatterEffect.options.strength;
      }

      const nextPixelEffect = nextEffects.find((effect) => effect.id === 'cursor-pixel');
      if (!nextPixelEffect) return;

      const nextGridSize = Math.max(1, Math.round(nextPixelEffect.options.gridSize));
      if (!pixelField || pixelField.gridSize !== nextGridSize) {
        if (pixelField) gl.deleteTexture(pixelField.texture.texture);
        pixelField = createPixelField(nextPixelEffect);
        mediaProgram.uniforms.u_pixelGrid.value = pixelField.texture;
      }

      pixelField.radius = nextPixelEffect.options.radius;
      pixelField.decay = nextPixelEffect.options.decay;
    };

    return {
      mesh: mediaMesh,
      source,
      updateLayout,
      updateEffects,
      updateFrame(deltaTime: number, pointer: FramePointer) {
        if (!pixelField && !flowField && !shatterField) return false;

        let isAnimating = false;
        if (pixelField) {
          const pixelPointer = getPixelPointer(pointer, currentLayout, pixelField.gridSize);
          if (pixelPointer.hovering && !pixelField.wasHovering) {
            pixelField.previousX = pixelPointer.pointerX;
            pixelField.previousY = pixelPointer.pointerY;
          }

          const velocityX = pixelPointer.hovering ? pixelPointer.pointerX - pixelField.previousX : 0;
          const velocityY = pixelPointer.hovering ? pixelPointer.pointerY - pixelField.previousY : 0;
          pixelField.previousX = pixelPointer.pointerX;
          pixelField.previousY = pixelPointer.pointerY;
          pixelField.wasHovering = pixelPointer.hovering;

          const fade = Math.pow(Math.min(Math.max(pixelField.decay, 0.0001), 1), deltaTime * 60);
          const interactionRadius = Math.max(pixelField.radius, 0.001);
          let isActive = false;
          let changed = false;

          for (let row = 0; row < pixelField.gridSize; row += 1) {
            const deltaY = row + 0.5 - pixelPointer.cursorRow;

            for (let column = 0; column < pixelField.gridSize; column += 1) {
              const deltaX = column + 0.5 - pixelPointer.cursorColumn;
              const distance = Math.hypot(deltaX, deltaY);
              const falloff = Math.max(0, 1 - distance / interactionRadius);
              const index = (row * pixelField.gridSize + column) * 4;
              const oldX = pixelField.data[index];
              const oldY = pixelField.data[index + 1];
              const nextX = oldX * fade + velocityX * falloff;
              const nextY = oldY * fade + velocityY * falloff;
              const valueX = Math.abs(nextX) < 0.0001 ? 0 : nextX;
              const valueY = Math.abs(nextY) < 0.0001 ? 0 : nextY;

              pixelField.data[index] = valueX;
              pixelField.data[index + 1] = valueY;
              if (valueX !== oldX || valueY !== oldY) changed = true;
              if (valueX !== 0 || valueY !== 0) isActive = true;
            }
          }

          if (changed) uploadPixelField(pixelField);
          isAnimating ||= isActive || changed;
        }

        if (flowField) {
          const flowPointer = getPixelPointer(pointer, currentLayout, flowField.gridSize);
          if (flowPointer.hovering && !flowField.wasHovering) {
            flowField.previousX = flowPointer.pointerX;
            flowField.previousY = flowPointer.pointerY;
            flowField.velocityX = 0;
            flowField.velocityY = 0;
          }

          const rawVelocityX =
            flowPointer.hovering && deltaTime > 0
              ? (flowPointer.pointerX - flowField.previousX) / deltaTime
              : 0;
          const rawVelocityY =
            flowPointer.hovering && deltaTime > 0
              ? (flowPointer.pointerY - flowField.previousY) / deltaTime
              : 0;
          flowField.previousX = flowPointer.pointerX;
          flowField.previousY = flowPointer.pointerY;
          flowField.wasHovering = flowPointer.hovering;
          flowField.velocityX = flowField.velocityX * 0.85 + rawVelocityX * 0.15;
          flowField.velocityY = flowField.velocityY * 0.85 + rawVelocityY * 0.15;

          const injecting =
            flowPointer.hovering &&
            Math.abs(rawVelocityX) + Math.abs(rawVelocityY) > 0.01 &&
            flowField.strength > 0;
          const fade = Math.exp(-(0.2 + Math.max(flowField.decay, 0)) * 2 * deltaTime);
          const flowSpeed = Math.max(flowField.trailSpread, 0) * 500 * deltaTime;
          let isActive = false;
          let changed = false;

          for (let row = 0; row < flowField.gridSize; row += 1) {
            for (let column = 0; column < flowField.gridSize; column += 1) {
              const index = (row * flowField.gridSize + column) * 4;
              const oldFlowX = flowField.data[index];
              const oldFlowY = flowField.data[index + 1];
              const oldDensity = flowField.data[index + 2];
              const nextFlowX = oldFlowX * fade;
              const nextFlowY = oldFlowY * fade;
              let nextDensity = oldDensity * fade;

              if (Math.abs(oldFlowX) > 0.001 || Math.abs(oldFlowY) > 0.001) {
                const advectX = column - oldFlowX * flowSpeed;
                const advectY = row - oldFlowY * flowSpeed;
                const x0 = Math.floor(advectX);
                const y0 = Math.floor(advectY);
                const x1 = x0 + 1;
                const y1 = y0 + 1;

                if (x0 >= 0 && y0 >= 0 && x1 < flowField.gridSize && y1 < flowField.gridSize) {
                  const fractionX = advectX - x0;
                  const fractionY = advectY - y0;
                  const index00 = (y0 * flowField.gridSize + x0) * 4 + 2;
                  const index01 = (y0 * flowField.gridSize + x1) * 4 + 2;
                  const index10 = (y1 * flowField.gridSize + x0) * 4 + 2;
                  const index11 = (y1 * flowField.gridSize + x1) * 4 + 2;
                  const sampledDensity =
                    flowField.data[index00] * (1 - fractionX) * (1 - fractionY) +
                    flowField.data[index01] * fractionX * (1 - fractionY) +
                    flowField.data[index10] * (1 - fractionX) * fractionY +
                    flowField.data[index11] * fractionX * fractionY;
                  nextDensity = sampledDensity * fade;
                }
              }

              flowField.tempData[index] = Math.abs(nextFlowX) < 0.0001 ? 0 : nextFlowX;
              flowField.tempData[index + 1] = Math.abs(nextFlowY) < 0.0001 ? 0 : nextFlowY;
              flowField.tempData[index + 2] = nextDensity < 0.0001 ? 0 : nextDensity;
              flowField.tempData[index + 3] = 0;
              if (
                flowField.tempData[index] !== oldFlowX ||
                flowField.tempData[index + 1] !== oldFlowY ||
                flowField.tempData[index + 2] !== oldDensity
              ) {
                changed = true;
              }
              if (
                Math.abs(flowField.tempData[index]) > 0.0001 ||
                Math.abs(flowField.tempData[index + 1]) > 0.0001 ||
                flowField.tempData[index + 2] > 0.0001
              ) {
                isActive = true;
              }
            }
          }

          const speed = Math.hypot(flowField.velocityX, flowField.velocityY);
          const speedScale = Math.min(speed * speed * 20, 1);
          const effectiveRadius = flowField.radiusPx * speedScale;
          if (injecting && effectiveRadius > 0.5) {
            const radiusSquared = effectiveRadius * effectiveRadius;
            const maxDistanceSquared = radiusSquared * 4;
            const addScale = flowField.strength * deltaTime;
            const speedMultiplier = Math.min(speed * 10, 1);

            for (let row = 0; row < flowField.gridSize; row += 1) {
              const cellY = (row + 0.5) / flowField.gridSize;
              const deltaY = (cellY - flowPointer.pointerY) * currentLayout.height;

              for (let column = 0; column < flowField.gridSize; column += 1) {
                const cellX = (column + 0.5) / flowField.gridSize;
                const deltaX = (cellX - flowPointer.pointerX) * currentLayout.width;
                const distanceSquared = deltaX * deltaX + deltaY * deltaY;
                if (distanceSquared >= maxDistanceSquared) continue;

                const index = (row * flowField.gridSize + column) * 4;
                const influence = Math.exp(-distanceSquared / radiusSquared);
                flowField.tempData[index] = Math.max(
                  -1,
                  Math.min(
                    1,
                    flowField.tempData[index] + flowField.velocityX * influence * addScale,
                  ),
                );
                flowField.tempData[index + 1] = Math.max(
                  -1,
                  Math.min(
                    1,
                    flowField.tempData[index + 1] + flowField.velocityY * influence * addScale,
                  ),
                );
                flowField.tempData[index + 2] = Math.min(
                  1,
                  flowField.tempData[index + 2] +
                    influence * addScale * speedMultiplier,
                );
                if (
                  Math.abs(flowField.tempData[index]) > 0.0001 ||
                  Math.abs(flowField.tempData[index + 1]) > 0.0001 ||
                  flowField.tempData[index + 2] > 0.0001
                ) {
                  isActive = true;
                  changed = true;
                }
              }
            }
          }

          flowField.data.set(flowField.tempData);
          if (changed) uploadFlowField(flowField);
          isAnimating ||= isActive || changed;
        }

        if (shatterField) {
          const shatterPointer = getPixelPointer(pointer, currentLayout, 1);
          if (shatterPointer.hovering && !shatterField.wasHovering) {
            shatterField.previousX = shatterPointer.pointerX;
            shatterField.previousY = shatterPointer.pointerY;
          }

          const frameDelta = Math.min(Math.max(deltaTime, 0), 1 / 30);
          const minDimension = Math.max(
            Math.min(currentLayout.width, currentLayout.height),
            1,
          );
          let velocityX =
            shatterPointer.hovering && frameDelta > 0
              ? ((shatterPointer.pointerX - shatterField.previousX) *
                  currentLayout.width) /
                minDimension /
                frameDelta
              : 0;
          let velocityY =
            shatterPointer.hovering && frameDelta > 0
              ? ((shatterPointer.pointerY - shatterField.previousY) *
                  currentLayout.height) /
                minDimension /
                frameDelta
              : 0;
          shatterField.previousX = shatterPointer.pointerX;
          shatterField.previousY = shatterPointer.pointerY;
          shatterField.wasHovering = shatterPointer.hovering;

          let speed = Math.hypot(velocityX, velocityY);
          const maxVelocity = 5 + shatterField.strength * 2;
          if (speed > maxVelocity) {
            const velocityScale = maxVelocity / speed;
            velocityX *= velocityScale;
            velocityY *= velocityScale;
            speed = maxVelocity;
          }

          const injecting =
            shatterPointer.hovering &&
            speed > 0.01 &&
            shatterField.strength > 0 &&
            shatterField.radiusPx > 0;
          const fade = Math.exp(-frameDelta / Math.max(shatterField.decay, 0.01));
          let isActive = false;
          let changed = false;

          for (let index = 0; index < shatterField.shardCount; index += 1) {
            const dataIndex = index * 4;
            const siteX = shatterField.data[dataIndex];
            const siteY = shatterField.data[dataIndex + 1];
            const oldX = shatterField.data[dataIndex + 2];
            const oldY = shatterField.data[dataIndex + 3];
            let nextX = oldX * fade;
            let nextY = oldY * fade;

            if (injecting) {
              const distanceX = (siteX - shatterPointer.pointerX) * currentLayout.width;
              const distanceY = (siteY - shatterPointer.pointerY) * currentLayout.height;
              const distance = Math.hypot(distanceX, distanceY);
              if (distance < shatterField.radiusPx) {
                const influence = Math.max(0, 1 - distance / shatterField.radiusPx);
                const influenceCurve = influence * influence;
                const pushForce =
                  influenceCurve * speed * shatterField.strength * frameDelta * 0.1;
                nextX +=
                  velocityX * pushForce +
                  (shatterRandom(shatterField.seed + index * 3) - 0.5) * pushForce * 0.2;
                nextY +=
                  velocityY * pushForce +
                  (shatterRandom(shatterField.seed + index * 3 + 1) - 0.5) *
                    pushForce *
                    0.2;
              }
            }

            const valueX = Math.abs(nextX) < 0.0001 ? 0 : Math.max(-0.12, Math.min(0.12, nextX));
            const valueY = Math.abs(nextY) < 0.0001 ? 0 : Math.max(-0.12, Math.min(0.12, nextY));
            shatterField.data[dataIndex + 2] = valueX;
            shatterField.data[dataIndex + 3] = valueY;
            if (valueX !== oldX || valueY !== oldY) changed = true;
            if (valueX !== 0 || valueY !== 0) isActive = true;
          }

          if (changed) uploadShatterField(shatterField);
          isAnimating ||= isActive || changed;
        }

        return isAnimating;
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

export function createImageMediaLayer({
  container,
  effects,
  image,
  renderer,
  scene,
  shared,
  source,
}: {
  container: HTMLElement;
  effects: ResolvedEffect[];
  image: HTMLImageElement;
  renderer: Renderer;
  scene: Transform;
  shared: SharedUniforms;
  source: string;
}): MediaLayer | null {
  return createTextureMediaLayer({
    effects,
    element: image,
    getLayout: () => getImageLayout(image, container),
    renderer,
    scene,
    shared,
    source,
    textureSource: image,
  });
}

export function createProceduralMediaLayer({
  effects,
  element,
  renderer,
  scene,
  shared,
  source,
}: {
  effects: ResolvedEffect[];
  element: HTMLElement;
  renderer: Renderer;
  scene: Transform;
  shared: SharedUniforms;
  source: string;
}): MediaLayer | null {
  const textureSource = document.createElement('canvas');
  textureSource.width = 1;
  textureSource.height = 1;

  return createTextureMediaLayer({
    effects,
    element,
    getLayout: () => getContainerLayout(element),
    procedural: true,
    renderer,
    scene,
    shared,
    source,
    textureSource,
  });
}
