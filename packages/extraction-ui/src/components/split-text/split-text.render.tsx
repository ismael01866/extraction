import React from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

import { cn } from '../../utils';
import { RUN_WIDTH_PROPERTY, SPLIT_TEXT_CLASS_NAMES } from './split-text.constants';
import { SplitTextMeasurements, backgroundStyle } from './split-text.measurement';
import type { SplitTextMode } from './split-text.types';
import { needsWordShaping, splitLetters, splitWords } from './split-text.utils';

const ONLY_WHITESPACE = /^\s+$/u;
const STAGGER_INTERVAL_MS = 35;

const animationDelayFor = (index: number, splitClassName?: string): string | undefined => {
  if (!splitClassName) return undefined;
  return `calc(var(--tw-transition-delay, 0s) + ${index * STAGGER_INTERVAL_MS}ms)`;
};

const UNSPLITTABLE_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
  'script',
  'style',
  'textarea',
]);

const LetterRun = ({
  id,
  word,
  startIndex,
  letterCount,
  measurement,
  splitClassName,
}: {
  id: string;
  word: string;
  startIndex: number;
  letterCount: number;
  measurement: SplitTextMeasurements[string] | undefined;
  splitClassName?: string;
}) => {
  const measured = measurement?.letterSlices.length === letterCount ? measurement : undefined;

  return (
    <span
      className={SPLIT_TEXT_CLASS_NAMES.run}
      data-split-run={id}
      data-measured={measured ? true : undefined}
      style={
        measured ? ({ [RUN_WIDTH_PROPERTY]: `${measured.width}px` } as CSSProperties) : undefined
      }
    >
      <span className={SPLIT_TEXT_CLASS_NAMES.source}>{word}</span>
      {measured ? (
        <span className={SPLIT_TEXT_CLASS_NAMES.slices} aria-hidden="true">
          {measured.letterSlices.map(({ left, width }, index) => (
            <span
              key={index}
              className={cn(
                SPLIT_TEXT_CLASS_NAMES.part,
                SPLIT_TEXT_CLASS_NAMES.letter,
                splitClassName,
              )}
              data-index={startIndex + index}
              style={{
                left,
                width,
                animationDelay: animationDelayFor(startIndex + index, splitClassName),
              }}
            >
              <span
                className={SPLIT_TEXT_CLASS_NAMES.glyph}
                style={{
                  left: -left,
                  width: `var(${RUN_WIDTH_PROPERTY})`,
                  ...backgroundStyle(measured.background),
                }}
              >
                {word}
              </span>
            </span>
          ))}
        </span>
      ) : null}
    </span>
  );
};

export const createSplitter = (
  by: SplitTextMode,
  measurements: SplitTextMeasurements,
  splitClassName?: string,
) => {
  let runIndex = 0;
  let partIndex = 0;

  const renderWord = (word: string): React.ReactNode => {
    if (ONLY_WHITESPACE.test(word)) return word;

    const id = String(runIndex++);
    const measurement = measurements[id];

    if (by === 'letter' && !needsWordShaping(word)) {
      const letterCount = splitLetters(word).length;
      const startIndex = partIndex;
      partIndex += letterCount;
      return (
        <LetterRun
          key={id}
          id={id}
          word={word}
          startIndex={startIndex}
          letterCount={letterCount}
          measurement={measurement}
          splitClassName={splitClassName}
        />
      );
    }

    const index = partIndex++;
    const splitIndex = by === 'line' ? (measurement?.line ?? index) : index;
    return (
      <span key={id} className={SPLIT_TEXT_CLASS_NAMES.fragment} data-split-fragment={id}>
        <span
          className={cn(
            SPLIT_TEXT_CLASS_NAMES.part,
            by === 'line' ? SPLIT_TEXT_CLASS_NAMES.line : SPLIT_TEXT_CLASS_NAMES.word,
            splitClassName,
          )}
          data-index={splitIndex}
          style={{
            ...backgroundStyle(measurement?.background),
            animationDelay: animationDelayFor(splitIndex, splitClassName),
          }}
        >
          {word}
        </span>
      </span>
    );
  };

  const split = (node: React.ReactNode): React.ReactNode =>
    React.Children.map(node, (child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return splitWords(String(child)).map(renderWord);
      }
      if (!React.isValidElement<ReactElement<{ children?: ReactNode }>['props']>(child))
        return child;
      if (typeof child.type === 'string' && UNSPLITTABLE_TAGS.has(child.type)) return child;
      return splitChildrenOf(child);
    });

  const splitChildrenOf = (element: ReactElement<{ children?: ReactNode }>) =>
    React.cloneElement(element, undefined, split(element.props.children));

  return { split, splitChildrenOf };
};
