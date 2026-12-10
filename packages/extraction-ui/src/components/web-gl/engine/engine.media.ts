import { Mesh, Plane, Program, Texture } from 'ogl';
import type { Renderer, Transform } from 'ogl';

import { composeProgram } from './compose';
import type { MediaLayer, MediaLayout, ResolvedEffect, SharedUniforms } from './engine.types';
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
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    mesh?.setParent(null);
    geometry?.remove();
    program?.remove();
    if (texture) gl.deleteTexture(texture.texture);
    element.removeAttribute(STATE_ATTRIBUTE);
  };

  try {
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
    };

    return {
      source,
      updateLayout,
      updateEffects,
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
