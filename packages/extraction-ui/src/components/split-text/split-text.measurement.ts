import type { CSSProperties } from 'react';

import { SPLIT_TEXT_CLASS_NAMES } from './split-text.constants';
import type { SplitTextMode } from './split-text.types';
import { splitLetters } from './split-text.utils';

type TextBackgroundMeasurement = {
  image: string;
  size: string;
  x: number;
  y: number;
};

type SplitTextMeasurement = {
  background?: TextBackgroundMeasurement;
  letterSlices: { left: number; width: number }[];
  line?: number;
  width?: number;
};

export type SplitTextMeasurements = Record<string, SplitTextMeasurement>;

const SPLIT_ELEMENTS_SELECTOR = '[data-split-run], [data-split-fragment]';
const LINE_TOP_TOLERANCE_PX = 2;

const layoutOffset = (element: HTMLElement, root: HTMLElement) => {
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = element;

  while (current && current !== root) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }

  return { x, y };
};

const usesTextGradient = (style: CSSStyleDeclaration): boolean => {
  if (style.backgroundImage === 'none') return false;

  return (
    style.backgroundClip.includes('text') ||
    style.getPropertyValue('-webkit-background-clip') === 'text'
  );
};

const createLineIndexer = () => {
  const lineTops: number[] = [];

  return (top: number): number => {
    const existingIndex = lineTops.findIndex(
      (lineTop) => Math.abs(lineTop - top) <= LINE_TOP_TOLERANCE_PX,
    );
    if (existingIndex !== -1) return existingIndex;
    return lineTops.push(top) - 1;
  };
};

const measureLetterSlices = (run: HTMLElement): SplitTextMeasurement | null => {
  const source = run.firstChild;
  if (!source || source.nodeType !== Node.ELEMENT_NODE) return null;

  const text = source.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE) return null;

  const bounds = run.getBoundingClientRect();
  const letterSlices: SplitTextMeasurement['letterSlices'] = [];
  let offset = 0;

  for (const letter of splitLetters(text.textContent ?? '')) {
    const range = document.createRange();
    range.setStart(text, offset);
    offset += letter.length;
    range.setEnd(text, offset);
    if (typeof range.getBoundingClientRect !== 'function') return null;

    const rect = range.getBoundingClientRect();
    letterSlices.push({ left: rect.left - bounds.left, width: rect.width });
  }

  if (!letterSlices.length || bounds.width <= 0) return null;
  return { letterSlices, width: bounds.width };
};

export const measureSplitText = (root: HTMLElement, by: SplitTextMode): SplitTextMeasurements => {
  const rootStyle = getComputedStyle(root);
  const hasGradient = usesTextGradient(rootStyle);
  const lineIndexOf = createLineIndexer();
  const measurements: SplitTextMeasurements = {};

  root.querySelectorAll<HTMLElement>(SPLIT_ELEMENTS_SELECTOR).forEach((element) => {
    if (element.closest(`.${SPLIT_TEXT_CLASS_NAMES.root}`) !== root) return;

    const id = element.dataset.splitRun ?? element.dataset.splitFragment;
    if (id === undefined) return;

    const { x, y } = layoutOffset(element, root);
    const background: TextBackgroundMeasurement | undefined = hasGradient
      ? {
          image: rootStyle.backgroundImage,
          size: `${root.offsetWidth}px ${root.offsetHeight}px`,
          x,
          y,
        }
      : undefined;

    if (element.hasAttribute('data-split-fragment')) {
      if (by === 'line') {
        measurements[id] = { letterSlices: [], line: lineIndexOf(y), background };
      } else if (background) {
        measurements[id] = { letterSlices: [], background };
      }
      return;
    }

    const letters = measureLetterSlices(element);
    if (letters) measurements[id] = { ...letters, background };
  });

  return measurements;
};

export const areMeasurementsEqual = (
  first: SplitTextMeasurements,
  second: SplitTextMeasurements,
): boolean => JSON.stringify(first) === JSON.stringify(second);

export const backgroundStyle = (
  background: TextBackgroundMeasurement | undefined,
): CSSProperties | undefined => {
  if (!background) return undefined;

  return {
    backgroundImage: background.image,
    backgroundSize: background.size,
    backgroundPosition: `${-background.x}px ${-background.y}px`,
    backgroundRepeat: 'no-repeat',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    WebkitTextFillColor: 'transparent',
  };
};
