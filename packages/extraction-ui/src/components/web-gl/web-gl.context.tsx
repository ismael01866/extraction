import type { RefObject } from 'react';
import { createContext } from 'react';

import type { createWebGlRegistry } from './web-gl.registry';

export type WebGlContextValue = ReturnType<typeof createWebGlRegistry> & {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  setCanvas: (canvas: HTMLCanvasElement | null) => void;
};

export const WebGlContext = createContext<WebGlContextValue | null>(null);
