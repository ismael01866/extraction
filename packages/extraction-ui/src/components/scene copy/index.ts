import { SceneRoot } from './scene';
import { SceneEffect } from './scene-effect';

export const Scene = Object.assign(SceneRoot, {
  Effect: SceneEffect,
});
