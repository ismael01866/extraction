import type { RefObject } from 'react';
import { createContext } from 'react';

import type { createWebGLRegistry } from './web-gl.registry';

export type WebGLContextValue = ReturnType<typeof createWebGLRegistry> & {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  setCanvas: (canvas: HTMLCanvasElement | null) => void;
};

export const WebGLContext = createContext<WebGLContextValue | null>(null);
