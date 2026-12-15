import { WebGLCanvas, WebGLEffect, WebGLFill, WebGLImage, WebGLRoot, WebGLText } from './web-gl';

export const WebGL = Object.assign(WebGLRoot, {
  Canvas: WebGLCanvas,
  Effect: WebGLEffect,
  Fill: WebGLFill,
  Image: WebGLImage,
  Text: WebGLText,
});
