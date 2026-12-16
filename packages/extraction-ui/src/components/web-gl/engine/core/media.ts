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
  influenceRadius: number;
  decay: number;
  previousX: number;
  previousY: number;
  wasHovering: boolean;
};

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
      influenceRadius: effect.options.influenceRadius,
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

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    mesh?.setParent(null);
    geometry?.remove();
    program?.remove();
    if (texture) gl.deleteTexture(texture.texture);
    if (pixelField) gl.deleteTexture(pixelField.texture.texture);
    element.removeAttribute(WEB_GL_STATE_ATTRIBUTE);
  };

  try {
    const pixelEffect = effects.find((effect) => effect.id === 'cursor-pixel');
    if (pixelEffect) pixelField = createPixelField(pixelEffect);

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
      applyLayout(mediaProgram, mediaMesh, nextLayout);
    };

    const updateEffects = (nextEffects: ResolvedEffect[]) => {
      updateEffectUniforms(mediaProgram, nextEffects);

      const nextPixelEffect = nextEffects.find((effect) => effect.id === 'cursor-pixel');
      if (!nextPixelEffect) return;

      const nextGridSize = Math.max(1, Math.round(nextPixelEffect.options.gridSize));
      if (!pixelField || pixelField.gridSize !== nextGridSize) {
        if (pixelField) gl.deleteTexture(pixelField.texture.texture);
        pixelField = createPixelField(nextPixelEffect);
        mediaProgram.uniforms.u_pixelGrid.value = pixelField.texture;
      }

      pixelField.influenceRadius = nextPixelEffect.options.influenceRadius;
      pixelField.decay = nextPixelEffect.options.decay;
    };

    return {
      mesh: mediaMesh,
      source,
      updateLayout,
      updateEffects,
      updateFrame(deltaTime: number, pointer: FramePointer) {
        if (!pixelField) return false;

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
        const interactionRadius = Math.max(pixelField.influenceRadius, 0.001);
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
        return isActive || changed;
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
