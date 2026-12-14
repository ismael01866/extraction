import React from 'react';

import { WebGl } from './index';
import { createWebGlRegistry } from './web-gl.registry';

import { render } from '@testing-library/react';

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

    expect(container.querySelector('#canvas-id')).toHaveClass('ex-web-gl-canvas', 'custom-canvas');
  });

  it('renders child images inside the registered image wrapper', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <WebGl>
        <WebGl.Canvas />
        <WebGl.Image effect={[{ type: 'bg-dither' }]} ref={ref}>
          <img src="/sample.webp" alt="sample" className="custom-image" />
        </WebGl.Image>
      </WebGl>,
    );

    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', '/sample.webp');
    expect(image).toHaveClass('custom-image');
    expect(image?.parentElement).toHaveClass('ex-web-gl-image');
    expect(ref.current).toBe(image?.parentElement);
  });

  it('replaces duplicate element registrations', () => {
    const registry = createWebGlRegistry();
    const element = document.createElement('div');
    const engineRegister = vi.fn(() => ({
      unregister: vi.fn(),
      update: vi.fn(),
    }));

    registry.register(element, [{ type: 'bg-chromatic' }], 'text');
    registry.register(element, [{ type: 'bg-liquid', speed: 0.5 }], 'text');
    registry.attach({
      register: engineRegister,
    } as unknown as Parameters<typeof registry.attach>[0]);

    expect(engineRegister).toHaveBeenCalledTimes(1);
    expect(engineRegister).toHaveBeenCalledWith(
      element,
      [{ type: 'bg-liquid', speed: 0.5 }],
      'text',
    );
  });
});
