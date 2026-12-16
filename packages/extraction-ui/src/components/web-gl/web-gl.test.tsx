import React from 'react';

import { WebGL } from './index';
import { createWebGLRegistry } from './web-gl.registry';

import { render } from '@testing-library/react';

describe('WebGL', () => {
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
      <WebGL>
        <WebGL.Canvas data-testid="web-gl-canvas" />
        <div>Content</div>
      </WebGL>,
    );

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveClass('ex-web-gl-canvas');
  });

  it('forwards the root ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<WebGL ref={ref} />);

    expect(ref.current).toBe(container.querySelector('.ex-web-gl'));
  });

  it('passes canvas props through', () => {
    const { container } = render(
      <WebGL>
        <WebGL.Canvas className="custom-canvas" id="canvas-id" />
      </WebGL>,
    );

    expect(container.querySelector('#canvas-id')).toHaveClass('ex-web-gl-canvas', 'custom-canvas');
  });

  it('renders and registers an image from its props without requiring effects', () => {
    const ref = React.createRef<HTMLImageElement>();
    const { container } = render(
      <WebGL>
        <WebGL.Canvas />
        <WebGL.Image
          src="/sample.webp"
          alt="sample"
          className="custom-image"
          ref={ref}
        />
      </WebGL>,
    );

    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', '/sample.webp');
    expect(image).toHaveAttribute('alt', 'sample');
    expect(image).toHaveClass('ex-web-gl-image', 'custom-image');
    expect(ref.current).toBe(image);
  });

  it('renders an effect stage after its preceding layers', () => {
    const { container } = render(
      <WebGL>
        <WebGL.Canvas />
        <WebGL.Effect data-testid="global-effect" effect={[{ type: 'cursor-liquid' }]} />
      </WebGL>,
    );

    expect(container.querySelector('[data-testid="global-effect"]')).toHaveClass(
      'ex-web-gl-effect',
    );
    expect(container.querySelector('[data-testid="global-effect"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('renders a fill layer', () => {
    const { container } = render(
      <WebGL>
        <WebGL.Canvas />
        <WebGL.Fill as="section" data-testid="fill" effect={[{ type: 'bg-flow' }]} />
      </WebGL>,
    );

    expect(container.querySelector('[data-testid="fill"]')).toHaveClass('ex-web-gl-fill');
    expect(container.querySelector('[data-testid="fill"]')?.tagName).toBe('SECTION');
  });

  it('supports asChild for text layers', () => {
    const { container } = render(
      <WebGL>
        <WebGL.Canvas />
        <WebGL.Text asChild>
          <h2 data-testid="text-layer">Text layer</h2>
        </WebGL.Text>
      </WebGL>,
    );

    const text = container.querySelector('[data-testid="text-layer"]');
    expect(text?.tagName).toBe('H2');
    expect(text).toHaveClass('ex-web-gl-text');
  });

  it('replaces duplicate element registrations', () => {
    const registry = createWebGLRegistry();
    const element = document.createElement('div');
    const engineRegister = vi.fn(() => ({
      unregister: vi.fn(),
      update: vi.fn(),
    }));

    registry.register(element, [{ type: 'bg-chromatic' }], 'text');
    registry.register(element, [{ type: 'filter-glitch', speed: 0.5 }], 'text');
    registry.attach({
      register: engineRegister,
    } as unknown as Parameters<typeof registry.attach>[0]);

    expect(engineRegister).toHaveBeenCalledTimes(1);
    expect(engineRegister).toHaveBeenCalledWith(
      element,
      [{ type: 'filter-glitch', speed: 0.5 }],
      'text',
    );
  });
});
