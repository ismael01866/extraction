import React from 'react';

import { describe, expect, it, vi } from 'vitest';

import { HoverPreviewContent, HoverPreviewRoot } from './hover-preview';
import { HoverPreview } from './index';

import { fireEvent, render, screen } from '@testing-library/react';

describe('HoverPreviewRoot', () => {
  it('renders a div with the preview class by default', () => {
    render(<HoverPreviewRoot data-testid="preview">Content</HoverPreviewRoot>);

    const preview = screen.getByTestId('preview');
    expect(preview.tagName).toBe('DIV');
    expect(preview).toHaveClass('ex-hover-preview');
  });

  it('supports custom elements and additional props', () => {
    render(
      <HoverPreviewRoot as="section" className="custom" id="preview" data-testid="preview">
        Content
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    expect(preview.tagName).toBe('SECTION');
    expect(preview).toHaveClass('ex-hover-preview', 'custom');
    expect(preview).toHaveAttribute('id', 'preview');
  });

  it('activates on pointer enter and removes activation on pointer leave', () => {
    render(
      <HoverPreviewRoot data-testid="preview">
        <HoverPreviewContent>Preview</HoverPreviewContent>
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 200,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 150 });
    expect(preview).toHaveAttribute('data-active');
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('50px');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('50px');

    fireEvent.pointerLeave(preview);
    expect(preview).not.toHaveAttribute('data-active');
  });

  it('starts interrupted fades from the visible opacity', () => {
    render(
      <HoverPreviewRoot data-testid="preview">
        <HoverPreviewContent>Preview</HoverPreviewContent>
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    const computed = vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      opacity: '0.37',
      visibility: 'visible',
    } as CSSStyleDeclaration);

    fireEvent.pointerEnter(preview);
    fireEvent.pointerLeave(preview);
    expect(preview.style.getPropertyValue('--ex-hover-preview-from-opacity')).toBe('0.37');

    computed.mockReturnValue({ opacity: '0.21', visibility: 'visible' } as CSSStyleDeclaration);
    fireEvent.pointerEnter(preview);
    expect(preview.style.getPropertyValue('--ex-hover-preview-from-opacity')).toBe('0.21');
    computed.mockRestore();
  });

  it('uses x-only and y-only follow modes', () => {
    const { rerender } = render(
      <HoverPreviewRoot follow="x" data-testid="preview">
        Preview
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 200,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 175 });
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('50px');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('50px');

    rerender(
      <HoverPreviewRoot follow="y" data-testid="preview">
        Preview
      </HoverPreviewRoot>,
    );
    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 175 });
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('100px');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('75px');
  });

  it('centers the preview when following is disabled', () => {
    render(
      <HoverPreviewRoot follow={false} data-testid="preview">
        Preview
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 200,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 175 });
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('100px');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('50px');
  });

  it('does not activate or move when disabled', () => {
    const onPointerEnter = vi.fn();
    const onPointerMove = vi.fn();

    render(
      <HoverPreviewRoot
        disabled
        data-testid="preview"
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
      >
        Preview
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 200,
      height: 100,
    } as DOMRect);

    expect(preview).toHaveAttribute('aria-disabled', 'true');

    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 150 });
    fireEvent.pointerMove(preview, { clientX: 160, clientY: 160 });

    expect(preview).not.toHaveAttribute('data-active');
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('');
    expect(onPointerEnter).not.toHaveBeenCalled();
    expect(onPointerMove).not.toHaveBeenCalled();
  });

  it('removes active state when disabled after activation', () => {
    const { rerender } = render(<HoverPreviewRoot data-testid="preview">Preview</HoverPreviewRoot>);

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview);
    expect(preview).toHaveAttribute('data-active');

    rerender(
      <HoverPreviewRoot disabled data-testid="preview">
        Preview
      </HoverPreviewRoot>,
    );

    expect(preview).not.toHaveAttribute('data-active');
  });

  it('applies pointer offsets', () => {
    render(
      <HoverPreviewRoot offset={{ x: 12, y: -8 }} data-testid="preview">
        Preview
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 200,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview, { clientX: 150, clientY: 175 });
    expect(preview.style.getPropertyValue('--ex-hover-x')).toBe('62px');
    expect(preview.style.getPropertyValue('--ex-hover-y')).toBe('67px');
  });

  it('calls pointer callbacks', () => {
    const onPointerEnter = vi.fn();
    const onPointerMove = vi.fn();
    const onPointerLeave = vi.fn();

    render(
      <HoverPreviewRoot
        data-testid="preview"
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        Preview
      </HoverPreviewRoot>,
    );

    const preview = screen.getByTestId('preview');
    vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
    } as DOMRect);

    fireEvent.pointerEnter(preview);
    fireEvent.pointerMove(preview);
    fireEvent.pointerLeave(preview);

    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(onPointerMove).toHaveBeenCalledOnce();
    expect(onPointerLeave).toHaveBeenCalledOnce();
  });
});

describe('HoverPreviewContent', () => {
  it('renders hidden content with the content class', () => {
    render(<HoverPreviewContent data-testid="content">Preview</HoverPreviewContent>);

    const content = screen.getByTestId('content');
    expect(content.tagName).toBe('DIV');
    expect(content).toHaveClass('ex-hover-preview-content');
    expect(content).toHaveAttribute('aria-hidden', 'true');
  });

  it('supports custom elements and compound usage', () => {
    render(
      <HoverPreview>
        <HoverPreview.Content as="section" data-testid="content">
          Preview
        </HoverPreview.Content>
      </HoverPreview>,
    );

    expect(screen.getByTestId('content').tagName).toBe('SECTION');
  });
});
