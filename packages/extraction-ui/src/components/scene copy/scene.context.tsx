import { createContext } from 'react';

import type { SceneContextValue } from './scene.types';

export const SceneContext = createContext<SceneContextValue | null>(null);
