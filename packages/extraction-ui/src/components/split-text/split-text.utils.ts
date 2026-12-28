type Segment = { segment: string; isWordLike?: boolean };
type Segmenter = { segment: (text: string) => Iterable<Segment> };
type SegmenterConstructor = new (locale?: string, options?: { granularity: 'word' | 'grapheme' }) => Segmenter;

const segment = (text: string, granularity: 'word' | 'grapheme') => {
  const Segmenter = (Intl as unknown as { Segmenter?: SegmenterConstructor }).Segmenter;
  return Segmenter ? Array.from(new Segmenter(undefined, { granularity }).segment(text)) : null;
};

export const splitWords = (text: string): string[] => {
  const segments = segment(text, 'word');
  if (!segments) return text.match(/\s+|\S+/gu) ?? [];

  const words: string[] = [];
  for (const { segment: value, isWordLike } of segments) {
    // Keep punctuation with the preceding word when possible.
    if (!isWordLike && /^\p{P}+$/u.test(value) && words.length && !/\s$/u.test(words[words.length - 1])) {
      words[words.length - 1] += value;
    } else {
      words.push(value);
    }
  }
  return words;
};

export const splitLetters = (text: string): string[] => {
  const segments = segment(text, 'grapheme');
  if (segments) return segments.map(({ segment: value }) => value);

  // Keep combining marks, emoji modifiers, ZWJ sequences and flag pairs together.
  const result: string[] = [];
  let regionalCount = 0;
  for (const char of Array.from(text)) {
    const point = char.codePointAt(0)!;
    const regional = point >= 0x1f1e6 && point <= 0x1f1ff;
    const joins = /\p{Mark}/u.test(char) || point === 0x200d ||
      (point >= 0x1f3fb && point <= 0x1f3ff);
    if (result.length && (joins || result[result.length - 1].endsWith('\u200D') || (regional && regionalCount % 2 === 1))) {
      result[result.length - 1] += char;
    } else {
      result.push(char);
    }
    regionalCount = regional ? regionalCount + 1 : 0;
  }
  return result;
};

// These scripts need contextual shaping across graphemes. Keep their words intact.
export const needsWordShaping = (text: string) => {
  const ranges = [
    [0x0590, 0x109f], [0x1780, 0x17ff], [0xa800, 0xabff],
    [0xfb1d, 0xfdff], [0xfe70, 0xfeff], [0x11000, 0x11fff],
  ];
  return Array.from(text).some((char) => {
    const point = char.codePointAt(0)!;
    return ranges.some(([start, end]) => point >= start && point <= end);
  });
};
