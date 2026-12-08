import { Mesh, Plane, Program, Texture } from 'ogl';
import type { Renderer, Transform } from 'ogl';

import { composeProgram, uniformName } from './compose';
import type { ResolvedEffect } from './compose';
import type { SharedUniforms } from './engine.frame-loop';
import { getImageLayout } from './engine.utils';

const STATE_ATTRIBUTE = 'data-web-gl-state';

export type MediaLayer = {
  source: string;
  updateLayout(): void;
  updateEffects(effects: ResolvedEffect[]): void;
  dispose(): void;
};

export function createMediaLayer({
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
  const layout = getImageLayout(image, container);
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
    image.removeAttribute(STATE_ATTRIBUTE);
  };

  try {
    const mediaTexture = new Texture(gl, {
      image,
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
    });
    texture = mediaTexture;

    const { vertex, fragment, uniforms: effectUniforms } = composeProgram(effects);
    const effectValues = Object.fromEntries(
      Object.entries(effectUniforms).map(([name, uniform]) => [name, { value: uniform.value }]),
    );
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
        ...effectValues,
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

    return {
      source,
      updateLayout() {
        const nextLayout = getImageLayout(image, container);
        if (!nextLayout) return;

        mediaMesh.scale.set(nextLayout.width, nextLayout.height, 1);
        mediaMesh.position.set(nextLayout.positionX, nextLayout.positionY, 0);
        const currentUniforms = mediaProgram.uniforms;
        currentUniforms.u_origin.value = [nextLayout.positionX, nextLayout.positionY];
        currentUniforms.u_size.value = [nextLayout.width, nextLayout.height];
        currentUniforms.u_uvScale.value = [nextLayout.uvScaleX, nextLayout.uvScaleY];
        currentUniforms.u_opacity.value = nextLayout.opacity;
        currentUniforms.u_radius.value = nextLayout.radius;
      },
      updateEffects(nextEffects) {
        nextEffects.forEach((effect, index) => {
          Object.entries(effect.options).forEach(([name, value]) => {
            const uniform = mediaProgram.uniforms[uniformName(index, name)];
            if (uniform) uniform.value = value;
          });
        });
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
