import React from 'react';

import { render } from '@testing-library/react';

import { WebGl } from './index';

describe('WebGl', () => {
  beforeAll(() => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it('renders the canvas as an explicit child element', () => {
    const { container } = render(
      <WebGl>
        <WebGl.Canvas data-testid="web-gl-canvas" />
        <div>Content</div>
      </WebGl>,
    );

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveClass('ex-web-gl-canvas');
  });

  it('forwards the root ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<WebGl ref={ref} />);

    expect(ref.current).toBe(container.querySelector('.ex-web-gl'));
  });

  it('passes canvas props through', () => {
    const { container } = render(
      <WebGl>
        <WebGl.Canvas className="custom-canvas" id="canvas-id" />
      </WebGl>,
    );

    expect(container.querySelector('#canvas-id')).toHaveClass(
      'ex-web-gl-canvas',
      'custom-canvas',
    );
  });
});