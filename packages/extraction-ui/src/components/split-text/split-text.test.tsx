import React from 'react';

import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SplitText } from './index';
import { needsWordShaping, splitLetters, splitWords } from './split-text.utils';

afterEach(() => vi.restoreAllMocks());

describe('SplitText', () => {
  it('renders a span by default and forwards root props and refs', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<SplitText by="word" ref={ref} id="title" className="fade-in">Hello world</SplitText>);
    const root = document.getElementById('title');
    expect(root?.tagName).toBe('SPAN');
    expect(root).toHaveClass('ex-split-text');
    expect(ref.current).toBe(root);
    expect(root?.querySelectorAll('.ex-split-text-word')).toHaveLength(2);
    expect(root?.querySelector('.ex-split-text-word')).toHaveClass('fade-in');
    expect(root?.querySelector('.ex-split-text-word')).toHaveAttribute('data-index', '0');
  });

  it('preserves inline markup, links, breaks and whitespace', () => {
    render(
      <SplitText as="h2" by="word" data-testid="heading">
        Hello <a href="/world">world</a><br /><em>again</em>!
      </SplitText>,
    );
    const root = screen.getByTestId('heading');
    expect(root.tagName).toBe('H2');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/world');
    expect(root.querySelector('br')).toBeInTheDocument();
    expect(root.querySelector('em')).toHaveTextContent('again');
    expect(root.textContent).toBe('Hello worldagain!');
  });

  it('supports asChild with a single semantic element', () => {
    render(<SplitText asChild by="word" className="fade-in"><h3>One two</h3></SplitText>);
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveClass('ex-split-text');
    expect(heading.querySelectorAll('.ex-split-text-word')).toHaveLength(2);
  });

  it('groups line fragments by their measured vertical positions', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.textContent === 'three' ? 24 : 0;
    });
    render(<SplitText by="line" data-testid="lines">one two three</SplitText>);
    const parts = screen.getByTestId('lines').querySelectorAll('.ex-split-text-line');
    expect(Array.from(parts, (part) => part.getAttribute('data-index'))).toEqual(['0', '0', '1']);
  });

  it('keeps joined scripts as words for letter mode', () => {
    render(<SplitText by="letter" data-testid="arabic">مرحبا بالعالم</SplitText>);
    const root = screen.getByTestId('arabic');
    expect(root.querySelectorAll('.ex-split-text-word')).toHaveLength(2);
    expect(root.textContent).toBe('مرحبا بالعالم');
  });

  it('renders measured letter slices as decorative content while retaining the source', () => {
    const rect = (left: number, width: number) => ({ left, width } as DOMRect);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(rect(0, 30));
    const createRange = document.createRange.bind(document);
    vi.spyOn(document, 'createRange').mockImplementation(() => {
      const range = createRange();
      Object.defineProperty(range, 'getBoundingClientRect', {
        value: () => rect(range.startOffset * 10, (range.endOffset - range.startOffset) * 10),
      });
      return range;
    });

    render(<SplitText by="letter" className="fade-in" data-testid="letters">cat</SplitText>);
    const root = screen.getByTestId('letters');
    expect(root.querySelector('.ex-split-text-source')).toHaveTextContent('cat');
    const slices = root.querySelectorAll('.ex-split-text-letter');
    expect(slices).toHaveLength(3);
    expect(Array.from(slices, (part) => part.getAttribute('data-index'))).toEqual(['0', '1', '2']);
    expect(slices[1]).toHaveClass('fade-in');
    expect(slices[1]).toHaveStyle({ left: '10px', width: '10px' });
    expect(root.querySelector('.ex-split-text-slices')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('text segmentation', () => {
  it('preserves emoji sequences and combining marks', () => {
    expect(splitLetters('👨‍👩‍👧‍👦🇯🇵e\u0301')).toEqual(['👨‍👩‍👧‍👦', '🇯🇵', 'e\u0301']);
  });

  it('preserves the original text across word segmentation', () => {
    for (const text of ['你好世界', 'こんにちは世界', 'ภาษาไทย', 'Hello,  world!', 'مرحبا بالعالم']) {
      expect(splitWords(text).join('')).toBe(text);
    }
    expect(needsWordShaping('مرحبا')).toBe(true);
    expect(needsWordShaping('hello')).toBe(false);
  });
});
