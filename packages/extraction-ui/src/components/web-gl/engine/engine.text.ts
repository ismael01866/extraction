import type { Renderer, Transform } from 'ogl';

import { createTextureMediaLayer } from './engine.media';
import type { MediaLayer, ResolvedEffect, SharedUniforms } from './engine.types';
import { getTextLayout } from './engine.utils';

export function createTextMediaLayer({
  container,
  dpr,
  effects,
  element,
  renderer,
  scene,
  shared,
  source,
}: {
  container: HTMLElement;
  dpr: number;
  effects: ResolvedEffect[];
  element: HTMLElement;
  renderer: Renderer;
  scene: Transform;
  shared: SharedUniforms;
  source: string;
}): MediaLayer | null {
  if (element.children.length) {
    throw new Error('Text targets must contain plain text without nested elements.');
  }

  if (!getTextLayout(element, container)) return null;

  const canvas = document.createElement('canvas');
  const refreshTexture = () => drawTextCanvas({ canvas, container, dpr, element });
  refreshTexture();

  return createTextureMediaLayer({
    effects,
    element,
    getLayout: () => getTextLayout(element, container),
    refreshTexture,
    renderer,
    scene,
    shared,
    source,
    textureSource: canvas,
  });
}

function drawTextCanvas({
  canvas,
  container,
  dpr,
  element,
}: {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  dpr: number;
  element: HTMLElement;
}) {
  const layout = getTextLayout(element, container);
  if (!layout) return;

  canvas.width = Math.max(1, Math.ceil(layout.width * dpr));
  canvas.height = Math.max(1, Math.ceil(layout.height * dpr));

  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  const style = getComputedStyle(element);
  const text = element.textContent?.trim() ?? '';
  const fontSize = Number.parseFloat(style.fontSize) || 16;
  const parsedLineHeight = Number.parseFloat(style.lineHeight);
  const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.2;

  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.fillStyle = style.color;
  context.textBaseline = 'alphabetic';
  const direction = style.direction === 'rtl' ? 'rtl' : 'ltr';
  context.direction = direction;
  context.textAlign = getCanvasTextAlign(style.textAlign);

  const left =
    (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.borderLeftWidth) || 0);
  const right =
    (Number.parseFloat(style.paddingRight) || 0) + (Number.parseFloat(style.borderRightWidth) || 0);
  const top =
    (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.borderTopWidth) || 0);
  const contentWidth = Math.max(1, layout.width - left - right);
  const lines = wrapText(context, text, contentWidth);
  const metrics = context.measureText('Hg');
  const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.8;
  const descent = metrics.actualBoundingBoxDescent || fontSize * 0.2;
  const baselineOffset = (lineHeight - ascent - descent) / 2 + ascent;

  lines.forEach((line, index) => {
    let x = left;
    if (context.textAlign === 'center') x += contentWidth / 2;
    if (
      context.textAlign === 'right' ||
      (context.textAlign === 'start' && direction === 'rtl') ||
      (context.textAlign === 'end' && direction === 'ltr')
    ) {
      x += contentWidth;
    }
    context.fillText(line, x, top + baselineOffset + index * lineHeight);
  });
}

function getCanvasTextAlign(value: string): CanvasRenderingContext2D['textAlign'] {
  if (
    value === 'center' ||
    value === 'left' ||
    value === 'right' ||
    value === 'start' ||
    value === 'end'
  ) {
    return value;
  }

  return 'start';
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  return text.split(/\r?\n/).flatMap((paragraph) => wrapParagraph(context, paragraph, maxWidth));
}

function wrapParagraph(context: CanvasRenderingContext2D, paragraph: string, maxWidth: number) {
  const words = paragraph.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];

  const lines: string[] = [];
  let line = words[0];

  words.slice(1).forEach((word) => {
    const candidate = `${line} ${word}`;
    if (context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
      return;
    }

    line = candidate;
  });

  lines.push(line);
  return lines;
}
