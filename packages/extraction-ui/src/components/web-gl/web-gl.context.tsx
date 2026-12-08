import { createContext } from 'react';

import type { createWebGlRegistry } from './web-gl.registry';

export type WebGlContextValue = ReturnType<typeof createWebGlRegistry>;

export const WebGlContext = createContext<WebGlContextValue | null>(null);
