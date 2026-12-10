import { WebGlCanvas, WebGlImage, WebGlRoot, WebGlText } from './web-gl';

export const WebGl = Object.assign(WebGlRoot, {
  Canvas: WebGlCanvas,
  Image: WebGlImage,
  Text: WebGlText,
});
