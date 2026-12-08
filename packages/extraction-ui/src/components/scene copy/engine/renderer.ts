import { Renderer } from 'ogl';

export type SceneFrameCallback = (time: number) => void;

export class SceneRenderer {
  readonly renderer: Renderer;

  private callbacks = new Set<SceneFrameCallback>();
  private resizeObserver?: ResizeObserver;
  private animationFrame = 0;
  private container?: HTMLElement;
  private destroyed = false;

  constructor() {
    this.renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    });

    this.renderer.gl.canvas.style.display = 'block';
  }

  get canvas() {
    return this.renderer.gl.canvas;
  }

  mount(container: HTMLElement) {
    this.container = container;
    container.appendChild(this.canvas);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });

    this.resizeObserver.observe(container);
    this.resize();

    return () => this.destroy();
  }

  resize() {
    if (!this.container || this.destroyed) return;

    const { width, height } = this.container.getBoundingClientRect();

    if (!width || !height) return;

    this.renderer.setSize(width, height);
  }

  addFrameCallback(callback: SceneFrameCallback) {
    if (this.destroyed) return () => {};

    this.callbacks.add(callback);
    this.start();

    return () => {
      this.callbacks.delete(callback);

      if (this.callbacks.size === 0) {
        this.stop();
      }
    };
  }

  private start() {
    if (this.animationFrame || this.destroyed) return;

    const frame = (time: number) => {
      if (this.destroyed || this.callbacks.size === 0) {
        this.animationFrame = 0;
        return;
      }

      this.callbacks.forEach((callback) => callback(time));

      this.animationFrame = requestAnimationFrame(frame);
    };

    this.animationFrame = requestAnimationFrame(frame);
  }

  private stop() {
    if (!this.animationFrame) return;

    cancelAnimationFrame(this.animationFrame);
    this.animationFrame = 0;
  }

  destroy() {
    if (this.destroyed) return;

    this.destroyed = true;

    this.stop();
    this.resizeObserver?.disconnect();
    this.callbacks.clear();

    this.canvas.remove();
    this.renderer.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
