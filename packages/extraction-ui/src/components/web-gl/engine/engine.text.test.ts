import type { Renderer, Transform } from 'ogl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createTextureMediaLayer } from './engine.media';
import { createTextMediaLayer } from './engine.text';
import type { SharedUniforms } from './engine.types';

vi.mock('./engine.media', () => ({
  createTextureMediaLayer: vi.fn(({ source }) => ({
    source,
    updateLayout() {},
    updateEffects() {},
    updateFrame() {
      return false;
    },
    dispose() {},
  })),
}));

describe('text media layers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders nested text nodes using each paragraph style', () => {
    const element = document.createElement('div');
    element.innerHTML =
      '<p style="font-size: 32px; font-weight: 700; color: rgb(1, 2, 3)">First paragraph</p>' +
      '<p style="font-size: 56px; font-weight: 600; color: rgb(4, 5, 6)">Second paragraph</p>';
    document.body.append(element);

    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 300, 120));
    const container = document.createElement('div');
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 500, 300));

    const fontValues: string[] = [];
    const canvasContext = {
      fillText: vi.fn(),
      measureText: vi.fn(() => ({
        actualBoundingBoxAscent: 8,
        actualBoundingBoxDescent: 2,
      })),
      setTransform: vi.fn(),
      set font(value: string) {
        fontValues.push(value);
      },
      get font() {
        return fontValues[fontValues.length - 1] ?? '';
      },
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(canvasContext);

    let startNode: Node | null = null;
    let startOffset = 0;
    vi.spyOn(document, 'createRange').mockImplementation(() => {
      let selectedNode: Node | null = null;
      return {
        selectNodeContents(node: Node) {
          selectedNode = node;
        },
        setStart(node: Node, offset: number) {
          startNode = node;
          startOffset = offset;
        },
        setEnd() {},
        getBoundingClientRect() {
          if (selectedNode === element) return new DOMRect(20, 30, 250, 74);
          const top = startNode?.parentElement?.style.fontSize === '56px' ? 80 : 30;
          return new DOMRect(20 + startOffset * 8, top, 8, 24);
        },
      } as unknown as Range;
    });

    const shared: SharedUniforms = {
      u_cursor: { value: [0, 0] },
      u_mouse: { value: [0, 0] },
      u_pointerTrail: { value: [] },
      u_presence: { value: 0 },
      u_sampledTrail: { value: [] },
      u_time: { value: 0 },
    };

    createTextMediaLayer({
      container,
      dpr: 1,
      effects: [],
      element,
      renderer: {} as Renderer,
      scene: {} as Transform,
      shared,
      source: 'text',
    });

    expect(canvasContext.fillText).toHaveBeenCalledWith(
      'First paragraph',
      expect.any(Number),
      expect.any(Number),
    );
    expect(canvasContext.fillText).toHaveBeenCalledWith(
      'Second paragraph',
      expect.any(Number),
      expect.any(Number),
    );
    expect(fontValues.some((font) => font.includes('700 32px'))).toBe(true);
    expect(fontValues.some((font) => font.includes('600 56px'))).toBe(true);
    expect(createTextureMediaLayer).toHaveBeenCalledWith(
      expect.objectContaining({
        textureSource: expect.objectContaining({ width: 300, height: 120 }),
      }),
    );
    element.remove();
  });
});
