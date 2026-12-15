import type { Renderer, Transform } from 'ogl';

import { createTextureMediaLayer } from './engine.media';
import type { MediaLayer, ResolvedEffect, SharedUniforms } from './engine.types';
import { getTextLayout } from './engine.utils';

type TextCanvasOptions = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  dpr: number;
  element: HTMLElement;
};

type TextRun = {
  text: string;
  left: number;
  top: number;
  style: CSSStyleDeclaration;
  opacity: number;
};

function getBaselineOffset(
  context: CanvasRenderingContext2D,
  fontSize: number,
  lineHeight: number,
) {
  const metrics = context.measureText('Hg');
  const ascent =
    metrics.fontBoundingBoxAscent || metrics.actualBoundingBoxAscent || fontSize * 0.8;
  const descent =
    metrics.fontBoundingBoxDescent || metrics.actualBoundingBoxDescent || fontSize * 0.2;
  return (lineHeight - ascent - descent) / 2 + ascent;
}

function getTextOpacity(element: HTMLElement, root: HTMLElement) {
  let opacity = 1;
  let current = element;

  while (current !== root) {
    const currentOpacity = Number.parseFloat(getComputedStyle(current).opacity);
    opacity *= Number.isFinite(currentOpacity) ? currentOpacity : 1;
    if (!current.parentElement) break;
    current = current.parentElement;
  }

  return opacity;
}

function getTextRuns(element: HTMLElement): TextRun[] {
  const runs: TextRun[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const rootRect = element.getBoundingClientRect();
  let textNode = walker.nextNode();

  while (textNode) {
    const text = textNode.textContent ?? '';
    const parent = textNode.parentElement ?? element;
    const style = getComputedStyle(parent);
    const opacity = getTextOpacity(parent, element);
    const fontSize = Number.parseFloat(style.fontSize) || 16;
    const parsedLineHeight = Number.parseFloat(style.lineHeight);
    const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.2;
    const range = document.createRange();
    let run: TextRun | null = null;

    const flushRun = () => {
      if (run) runs.push(run);
      run = null;
    };

    for (let offset = 0; offset < text.length;) {
      const codePoint = text.codePointAt(offset);
      if (codePoint === undefined) break;

      const character = String.fromCodePoint(codePoint);
      const nextOffset = offset + character.length;
      range.setStart(textNode, offset);
      range.setEnd(textNode, nextOffset);

      const rect = range.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const lineTop = rect.top + (rect.height - lineHeight) / 2;
        const top = lineTop - rootRect.top;
        if (run && Math.abs(top - run.top) < 1) {
          run.text += character;
        } else {
          flushRun();
          run = {
            text: character,
            left: rect.left - rootRect.left,
            top,
            style,
            opacity,
          };
        }
      }

      offset = nextOffset;
    }

    flushRun();
    textNode = walker.nextNode();
  }

  return runs;
}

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

function drawTextCanvas({ canvas, container, dpr, element }: TextCanvasOptions) {
  const layout = getTextLayout(element, container);
  if (!layout) return;

  canvas.width = Math.max(1, Math.ceil(layout.width * dpr));
  canvas.height = Math.max(1, Math.ceil(layout.height * dpr));

  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  context.textBaseline = 'alphabetic';

  getTextRuns(element).forEach((run) => {
    const fontSize = Number.parseFloat(run.style.fontSize) || 16;
    const parsedLineHeight = Number.parseFloat(run.style.lineHeight);
    const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.2;

    context.font = `${run.style.fontStyle} ${run.style.fontWeight} ${run.style.fontSize} ${run.style.fontFamily}`;
    context.fillStyle = run.style.color;
    context.globalAlpha = run.opacity;
    context.direction = run.style.direction === 'rtl' ? 'rtl' : 'ltr';
    context.textAlign = 'left';

    const baselineOffset = getBaselineOffset(context, fontSize, lineHeight);
    context.fillText(run.text, run.left, run.top + baselineOffset);
  });
}
