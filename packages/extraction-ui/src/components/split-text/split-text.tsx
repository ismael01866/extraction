'use client';

import React, { CSSProperties, ElementType, useEffect, useMemo, useRef, useState } from 'react';

import './split-text.css';

import { cn, mergeRefs } from '../../utils';
import { Element } from '../element';
import { SplitTextProps } from './split-text.types';
import { needsWordShaping, splitLetters, splitWords } from './split-text.utils';

type Slice = { left: number; width: number };
type Measurement = {
  slices: Slice[];
  width?: number;
  background?: { image: string; size: string; x: number; y: number };
};
type Measurements = Record<string, Measurement>;

const voidElements = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr', 'script', 'style', 'textarea']);

// Offset coordinates describe layout even while a part is being transformed.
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

const backgroundStyle = (background: Measurement['background']): CSSProperties | undefined =>
  background ? {
    backgroundImage: background.image,
    backgroundSize: background.size,
    backgroundPosition: `${-background.x}px ${-background.y}px`,
    backgroundRepeat: 'no-repeat',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    WebkitTextFillColor: 'transparent',
  } : undefined;

export const SplitText = <T extends ElementType = 'span'>(props: SplitTextProps<T>) => {
  const {
    as = 'span', asChild = false, by = 'letter', children, className, cssClassName,
    ref: forwardedRef, ...rest
  } = props;
  const rootRef = useRef<HTMLElement>(null);
  const ref = useMemo(() => mergeRefs(rootRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);
  const [measurements, setMeasurements] = useState<Measurements>({});

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    let disposed = false;

    const measure = () => {
      if (disposed) return;
      const rootStyle = getComputedStyle(root);
      const gradient = rootStyle.backgroundImage !== 'none' &&
        (rootStyle.backgroundClip.includes('text') || rootStyle.webkitBackgroundClip === 'text');
      const next: Measurements = {};
      const lines: number[] = [];
      const fragments = root.querySelectorAll<HTMLElement>('[data-split-run], [data-split-fragment]');

      fragments.forEach((run) => {
        if (run.closest('.ex-split-text') !== root) return;
        const id = run.dataset.splitRun ?? run.dataset.splitFragment;
        if (id === undefined) return;
        const { x, y } = layoutOffset(run, root);
        const background = gradient ? {
          image: rootStyle.backgroundImage,
          size: `${root.offsetWidth}px ${root.offsetHeight}px`,
          x, y,
        } : undefined;

        if (run.hasAttribute('data-split-fragment')) {
          if (by === 'line') {
            let line = lines.findIndex((top) => Math.abs(top - y) <= 2);
            if (line < 0) { line = lines.length; lines.push(y); }
            next[id] = { slices: [{ left: line, width: 0 }], background };
          } else if (background) {
            next[id] = { slices: [], background };
          }
          return;
        }

        const source = run.firstChild;
        if (!source || source.nodeType !== Node.ELEMENT_NODE) return;
        const text = source.firstChild;
        if (!text || text.nodeType !== Node.TEXT_NODE) return;
        const slices: Slice[] = [];
        let offset = 0;
        const bounds = run.getBoundingClientRect();
        for (const letter of splitLetters(text.textContent ?? '')) {
          const range = document.createRange();
          range.setStart(text, offset);
          offset += letter.length;
          range.setEnd(text, offset);
          if (typeof range.getBoundingClientRect !== 'function') return;
          const rect = range.getBoundingClientRect();
          slices.push({ left: rect.left - bounds.left, width: rect.width });
        }
        if (slices.length && bounds.width > 0) next[id] = { slices, width: bounds.width, background };
      });

      setMeasurements((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(root);
    window.addEventListener('resize', schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    void document.fonts?.ready.then(schedule);
    return () => {
      disposed = true;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, [by, children, className, rest.style]);

  let runIndex = 0;
  let partIndex = 0;
  const split = (node: React.ReactNode): React.ReactNode => React.Children.map(node, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return splitWords(String(child)).map((word) => {
        if (/^\s+$/u.test(word)) return word;
        const id = String(runIndex++);
        const measurement = measurements[id];

        if (by === 'letter' && !needsWordShaping(word)) {
          const letters = splitLetters(word);
          const start = partIndex;
          partIndex += letters.length;
          const measured = measurement?.slices.length === letters.length;
          return (
            <span
              key={id}
              className="ex-split-text-run"
              data-split-run={id}
              data-measured={measured || undefined}
              style={measured ? { '--ex-split-text-run-width': `${measurement.width}px` } as CSSProperties : undefined}
            >
              <span className="ex-split-text-source">{word}</span>
              {measured ? (
                <span className="ex-split-text-slices" aria-hidden="true">
                  {measurement.slices.map(({ left, width }, index) => (
                    <span
                      key={index}
                      className={cn('ex-split-text-part ex-split-text-letter', className)}
                      data-index={start + index}
                      style={{ left, width }}
                    >
                      <span
                        className="ex-split-text-glyph"
                        style={{ left: -left, width: 'var(--ex-split-text-run-width)', ...backgroundStyle(measurement.background) }}
                      >{word}</span>
                    </span>
                  ))}
                </span>
              ) : null}
            </span>
          );
        }

        const index = partIndex++;
        const line = by === 'line' ? measurement?.slices[0]?.left ?? index : index;
        const part = (
          <span
            className={cn('ex-split-text-part', `ex-split-text-${by === 'letter' ? 'word' : by}`, className)}
            data-index={line}
            style={backgroundStyle(measurement?.background)}
          >{word}</span>
        );
        return (
          <span key={id} className="ex-split-text-fragment" data-split-fragment={id}>
            {part}
          </span>
        );
      });
    }
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return child;
    if (typeof child.type === 'string' && voidElements.has(child.type)) return child;
    return React.cloneElement(child, undefined, split(child.props.children));
  });

  const content = asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
    ? React.cloneElement(children, undefined, split(children.props.children))
    : split(children);

  return (
    <Element
      as={as as ElementType}
      asChild={asChild}
      ref={ref}
      cssClassName={cn('ex-split-text', cssClassName)}
      data-by={by}
      {...rest}
    >{content}</Element>
  );
};

SplitText.displayName = 'SplitText';
