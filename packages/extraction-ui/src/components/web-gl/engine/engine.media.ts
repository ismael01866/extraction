import { Mesh, Plane, Program, Texture } from 'ogl';
import type { Renderer, Transform } from 'ogl';

import { composeProgram } from './compose';
import type {
  FramePointer,
  MediaLayer,
  MediaLayout,
  ResolvedEffect,
  SharedUniforms,
} from './engine.types';
import { getImageLayout, uniformName } from './engine.utils';

const STATE_ATTRIBUTE = 'data-web-gl-state';

function createEffectUniforms(uniforms: Record<string, { value: number }>) {
  return Object.fromEntries(
    Object.entries(uniforms).map(([name, uniform]) => [name, { value: uniform.value }]),
  );
}

export function createTextureMediaLayer({
  effects,
  element,
  getLayout,
  refreshTexture,
  renderer,
  scene,
  shared,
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
  let pixelField: {
    gridSize: number;
    data: Float32Array;
    texture: Texture;
    uploaded: boolean;
    radius: number;
    decay: number;
    previousX: number;
    previousY: number;
    wasHovering: boolean;
  } | null = null;
  let currentLayout = layout;
  let disposed = false;

  const createPixelField = (effect: ResolvedEffect) => {
    const gridSize = Math.max(1, Math.round(effect.options.radiusCells));
    const data = new Float32Array(gridSize * gridSize * 4);
    const internalFormat = renderer.isWebgl2
      ? (gl as WebGL2RenderingContext).RGBA32F
      : gl.RGBA;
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

  const uploadPixelField = (field: NonNullable<typeof pixelField>) => {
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
    element.removeAttribute(STATE_ATTRIBUTE);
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
        t_map: { value: mediaTexture },
        ...(pixelField ? { u_pixelGrid: { value: pixelField.texture } } : {}),
        u_origin: { value: [layout.positionX, layout.positionY] },
        u_size: { value: [layout.width, layout.height] },
        u_uvScale: { value: [layout.uvScaleX, layout.uvScaleY] },
        u_opacity: { value: layout.opacity },
        u_radius: { value: layout.radius },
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
      mediaMesh.scale.set(nextLayout.width, nextLayout.height, 1);
      mediaMesh.position.set(nextLayout.positionX, nextLayout.positionY, 0);
      const currentUniforms = mediaProgram.uniforms;
      currentUniforms.u_origin.value = [nextLayout.positionX, nextLayout.positionY];
      currentUniforms.u_size.value = [nextLayout.width, nextLayout.height];
      currentUniforms.u_uvScale.value = [nextLayout.uvScaleX, nextLayout.uvScaleY];
      currentUniforms.u_opacity.value = nextLayout.opacity;
      currentUniforms.u_radius.value = nextLayout.radius;
    };

    const updateEffects = (nextEffects: ResolvedEffect[]) => {
      nextEffects.forEach((effect, index) => {
        Object.entries(effect.options).forEach(([name, value]) => {
          const uniform = mediaProgram.uniforms[uniformName(index, name)];
          if (uniform) uniform.value = value;
        });
      });

      const nextPixelEffect = nextEffects.find((effect) => effect.id === 'cursor-pixel');
      if (!nextPixelEffect) return;

      const nextGridSize = Math.max(1, Math.round(nextPixelEffect.options.radiusCells));
      if (!pixelField || pixelField.gridSize !== nextGridSize) {
        if (pixelField) gl.deleteTexture(pixelField.texture.texture);
        pixelField = createPixelField(nextPixelEffect);
        mediaProgram.uniforms.u_pixelGrid.value = pixelField.texture;
      }

      pixelField.radius = nextPixelEffect.options.radius;
      pixelField.decay = nextPixelEffect.options.decay;
    };

    return {
      source,
      updateLayout,
      updateEffects,
      updateFrame(deltaTime: number, pointer: FramePointer) {
        if (!pixelField) return false;

        const layoutWidth = Math.max(currentLayout.width, 1);
        const layoutHeight = Math.max(currentLayout.height, 1);
        const localX = (pointer.x - currentLayout.positionX) / layoutWidth + 0.5;
        const localY = (pointer.y - currentLayout.positionY) / layoutHeight + 0.5;
        const pointerX = (localX - 0.5) * currentLayout.uvScaleX + 0.5;
        const pointerY = (localY - 0.5) * currentLayout.uvScaleY + 0.5;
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

        if (hovering && !pixelField.wasHovering) {
          pixelField.previousX = pointerX;
          pixelField.previousY = pointerY;
        }

        const velocityX = hovering ? pointerX - pixelField.previousX : 0;
        const velocityY = hovering ? pointerY - pixelField.previousY : 0;
        pixelField.previousX = pointerX;
        pixelField.previousY = pointerY;
        pixelField.wasHovering = hovering;

        const fade = Math.pow(
          Math.min(Math.max(pixelField.decay, 0.0001), 1),
          deltaTime * 60,
        );
        const interactionRadius = Math.max(pixelField.radius, 0.001);
        const cursorColumn = pointerX * pixelField.gridSize;
        const cursorRow = pointerY * pixelField.gridSize;
        let isActive = false;
        let changed = false;

        for (let row = 0; row < pixelField.gridSize; row += 1) {
          const deltaY = row + 0.5 - cursorRow;

          for (let column = 0; column < pixelField.gridSize; column += 1) {
            const deltaX = column + 0.5 - cursorColumn;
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
