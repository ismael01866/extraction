import { WebGlCanvas, WebGlContainer, WebGlImage, WebGlRoot, WebGlText } from './web-gl';

export const WebGl = Object.assign(WebGlRoot, {
  Canvas: WebGlCanvas,
  Container: WebGlContainer,
  Image: WebGlImage,
  Text: WebGlText,
});
