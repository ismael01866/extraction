import { SceneTransformValue } from '../scene.types';

export class SceneTransform {
  private contributions = new Map<symbol, SceneTransformValue>();

  private originalTransform: string;
  private originalPriority: string;
  private baseTransform: string;

  constructor(private element: HTMLElement) {
    this.originalTransform = element.style.getPropertyValue('transform');
    this.originalPriority = element.style.getPropertyPriority('transform');

    const computedTransform = window.getComputedStyle(element).transform;

    this.baseTransform = computedTransform === 'none' ? '' : computedTransform;
  }

  set(key: symbol, value: SceneTransformValue) {
    this.contributions.set(key, value);
    this.apply();
  }

  remove(key: symbol) {
    this.contributions.delete(key);
    this.apply();
  }

  destroy() {
    this.contributions.clear();
    this.restore();
  }

  private apply() {
    if (this.contributions.size === 0) {
      this.restore();
      return;
    }

    const transform: Required<SceneTransformValue> = {
      translateX: 0,
      translateY: 0,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
      skewX: 0,
      skewY: 0,
    };

    this.contributions.forEach((contribution) => {
      transform.translateX += contribution.translateX ?? 0;
      transform.translateY += contribution.translateY ?? 0;
      transform.rotate += contribution.rotate ?? 0;
      transform.scaleX *= contribution.scaleX ?? 1;
      transform.scaleY *= contribution.scaleY ?? 1;
      transform.skewX += contribution.skewX ?? 0;
      transform.skewY += contribution.skewY ?? 0;
    });

    const parts = [
      this.baseTransform,
      `translate(${transform.translateX}px, ${transform.translateY}px)`,
      `rotate(${transform.rotate}deg)`,
      `skew(${transform.skewX}deg, ${transform.skewY}deg)`,
      `scale(${transform.scaleX}, ${transform.scaleY})`,
    ].filter(Boolean);

    this.element.style.setProperty('transform', parts.join(' '), this.originalPriority);
  }

  private restore() {
    if (this.originalTransform) {
      this.element.style.setProperty('transform', this.originalTransform, this.originalPriority);
    } else {
      this.element.style.removeProperty('transform');
    }
  }
}
