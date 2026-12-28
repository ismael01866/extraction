type TextSegmentationGranularity = 'word' | 'grapheme';
type IntlTextSegment = { segment: string; isWordLike?: boolean };
type UnicodeCodePointRange = readonly [start: number, end: number];

const WHITESPACE_OR_NON_WHITESPACE_RUNS = /\s+|\S+/gu;
const ONLY_PUNCTUATION = /^\p{P}+$/u;
const TRAILING_WHITESPACE = /\s$/u;
const COMBINING_MARK = /\p{Mark}/u;

const ZERO_WIDTH_JOINER = '\u200D';
const SKIN_TONE_MODIFIERS: UnicodeCodePointRange = [0x1f3fb, 0x1f3ff];
const REGIONAL_INDICATORS: UnicodeCodePointRange = [0x1f1e6, 0x1f1ff];
const REGIONAL_INDICATORS_PER_FLAG = 2;

const SHAPED_SCRIPT_RANGES: readonly UnicodeCodePointRange[] = [
  [0x0590, 0x109f],
  [0x1780, 0x17ff],
  [0xa800, 0xabff],
  [0xfb1d, 0xfdff],
  [0xfe70, 0xfeff],
  [0x11000, 0x11fff],
];

const isInRange = (codePoint: number, [start, end]: UnicodeCodePointRange): boolean =>
  codePoint >= start && codePoint <= end;

const codePointOf = (character: string): number => character.codePointAt(0)!;

const segmentText = (
  text: string,
  granularity: TextSegmentationGranularity,
): IntlTextSegment[] | null => {
  const { Segmenter } = Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      options?: { granularity: TextSegmentationGranularity },
    ) => { segment: (text: string) => Iterable<IntlTextSegment> };
  };
  return Segmenter ? Array.from(new Segmenter(undefined, { granularity }).segment(text)) : null;
};

const attachesToPreviousWord = (
  { segment, isWordLike }: IntlTextSegment,
  previousWord: string | undefined,
): boolean =>
  previousWord !== undefined &&
  !isWordLike &&
  ONLY_PUNCTUATION.test(segment) &&
  !TRAILING_WHITESPACE.test(previousWord);

export const splitWords = (text: string): string[] => {
  const segments = segmentText(text, 'word');
  if (!segments) return text.match(WHITESPACE_OR_NON_WHITESPACE_RUNS) ?? [];

  const words: string[] = [];
  for (const textSegment of segments) {
    if (attachesToPreviousWord(textSegment, words[words.length - 1])) {
      words[words.length - 1] += textSegment.segment;
    } else {
      words.push(textSegment.segment);
    }
  }
  return words;
};

const extendsGrapheme = (character: string): boolean => {
  if (character === ZERO_WIDTH_JOINER) return true;
  if (COMBINING_MARK.test(character)) return true;
  return isInRange(codePointOf(character), SKIN_TONE_MODIFIERS);
};

const isCarriageReturnLineFeed = (previousGrapheme: string, character: string): boolean =>
  previousGrapheme === '\r' && character === '\n';

const joinsPreviousGrapheme = (
  character: string,
  previousGrapheme: string,
  completesFlagPair: boolean,
): boolean => {
  if (extendsGrapheme(character)) return true;
  if (previousGrapheme.endsWith(ZERO_WIDTH_JOINER)) return true;
  if (isCarriageReturnLineFeed(previousGrapheme, character)) return true;
  return completesFlagPair;
};

const splitGraphemesFallback = (text: string): string[] => {
  const graphemes: string[] = [];
  let regionalIndicatorCount = 0;

  for (const character of Array.from(text)) {
    const previousGrapheme: string | undefined = graphemes[graphemes.length - 1];
    const isRegionalIndicator = isInRange(codePointOf(character), REGIONAL_INDICATORS);
    const completesFlagPair =
      isRegionalIndicator && regionalIndicatorCount % REGIONAL_INDICATORS_PER_FLAG === 1;

    regionalIndicatorCount = isRegionalIndicator ? regionalIndicatorCount + 1 : 0;

    if (previousGrapheme === undefined) {
      graphemes.push(character);
      continue;
    }

    if (joinsPreviousGrapheme(character, previousGrapheme, completesFlagPair)) {
      graphemes[graphemes.length - 1] += character;
    } else {
      graphemes.push(character);
    }
  }

  return graphemes;
};

export const splitLetters = (text: string): string[] =>
  segmentText(text, 'grapheme')?.map(({ segment }) => segment) ?? splitGraphemesFallback(text);

const isShapedCharacter = (character: string): boolean => {
  const codePoint = codePointOf(character);
  return SHAPED_SCRIPT_RANGES.some((range) => isInRange(codePoint, range));
};

export const needsWordShaping = (text: string): boolean => Array.from(text).some(isShapedCharacter);
