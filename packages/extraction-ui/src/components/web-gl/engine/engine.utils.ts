import { effects } from '../effects';
import type { WebGlEffectConfig } from '../web-gl.types';
import type { MediaLayout, ResolvedEffect } from './engine.types';

function parseHexColor(color: string): number | null {
  const hex = color.trim().replace(/^#/, '');
  const normalized =
    hex.length === 3 ? [...hex].map((channel) => channel.repeat(2)).join('') : hex;

  if (!/^[\da-f]{6}$/i.test(normalized)) return null;

  return Number.parseInt(normalized, 16);
}

export function resolveEffects(configs: WebGlEffectConfig[]): ResolvedEffect[] {
  return configs.map((config) => {
    const definition = effects[config.type];
    const options: Record<string, number> = { ...definition.defaults };
    const hasCanonicalDecay = Object.prototype.hasOwnProperty.call(config, 'decay');

    Object.entries(config).forEach(([name, value]) => {
      const isLegacyDecay =
        (config.type === 'cursor-pixel' && name === 'trail') ||
        (config.type === 'cursor-ripple' && name === 'decayRate');
      const isLegacyExpand = config.type === 'cursor-ripple' && name === 'expandRate';

      if ((isLegacyDecay && hasCanonicalDecay) || (isLegacyExpand && 'expand' in config)) return;

      const optionName = isLegacyDecay ? 'decay' : isLegacyExpand ? 'expand' : name;

      if (
        optionName !== 'type' &&
        typeof value === 'number' &&
        Object.prototype.hasOwnProperty.call(options, optionName)
      ) {
        options[optionName] = value;
      }
    });

    if (config.type === 'cursor-dither' && typeof config.color === 'string') {
      const color = parseHexColor(config.color);

      if (color !== null) options.color = color;
    }

    return { id: config.type, definition, options };
  });
}

export function uniformName(index: number, option: string) {
  return `u_fx${index}_${option}`;
}

export function getImageFitLayout(
  fit: string,
  width: number,
  height: number,
  naturalWidth: number,
  naturalHeight: number,
) {
  const fillLayout = { width, height, uvScaleX: 1, uvScaleY: 1 };

  if (fit === 'cover') {
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    return {
      ...fillLayout,
      uvScaleX: width / (naturalWidth * scale),
      uvScaleY: height / (naturalHeight * scale),
    };
  }

  if (fit === 'contain') {
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    return {
      ...fillLayout,
      width: naturalWidth * scale,
      height: naturalHeight * scale,
    };
  }

  if (fit === 'scale-down') {
    const scale = Math.min(1, width / naturalWidth, height / naturalHeight);
    return {
      ...fillLayout,
      width: naturalWidth * scale,
      height: naturalHeight * scale,
    };
  }

  if (fit === 'none') {
    return {
      ...fillLayout,
      width: naturalWidth,
      height: naturalHeight,
    };
  }

  return fillLayout;
}

export function getImageLayout(image: HTMLImageElement, element: HTMLElement): MediaLayout | null {
  const imageRect = image.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();

  const width = imageRect.width;
  const height = imageRect.height;
  const naturalWidth = image.naturalWidth;
  const naturalHeight = image.naturalHeight;

  if (!width || !height || !naturalWidth || !naturalHeight) return null;

  const style = getComputedStyle(image);
  const fitLayout = getImageFitLayout(style.objectFit, width, height, naturalWidth, naturalHeight);

  return {
    ...fitLayout,
    ...getPositionLayout(imageRect, elementRect, element),
    ...getStyleLayout(style),
  };
}

export function getTextLayout(element: HTMLElement, container: HTMLElement): MediaLayout | null {
  const elementRect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const width = elementRect.width;
  const height = elementRect.height;

  if (!width || !height) return null;

  const style = getComputedStyle(element);

  return {
    width,
    height,
    uvScaleX: 1,
    uvScaleY: 1,
    ...getPositionLayout(elementRect, containerRect, container),
    ...getStyleLayout(style),
  };
}

function getPositionLayout(elementRect: DOMRect, containerRect: DOMRect, container: HTMLElement) {
  return {
    positionX:
      elementRect.left - containerRect.left + elementRect.width / 2 - container.clientWidth / 2,
    positionY: -(
      elementRect.top -
      containerRect.top +
      elementRect.height / 2 -
      container.clientHeight / 2
    ),
  };
}

function getStyleLayout(style: CSSStyleDeclaration) {
  return {
    opacity: Number.parseFloat(style.opacity) || 0,
    radius: Math.max(0, Number.parseFloat(style.borderRadius) || 0),
  };
}
