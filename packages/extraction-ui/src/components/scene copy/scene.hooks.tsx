'use client';

import { useContext } from 'react';

import { SceneContext } from './scene.context';

export function useSceneContext() {
  const context = useContext(SceneContext);

  if (!context) {
    throw new Error('Scene components must be used within Scene.Root.');
  }

  return context;
}
