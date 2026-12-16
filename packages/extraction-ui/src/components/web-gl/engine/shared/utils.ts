import { effects } from '../../effects';
import type { WebGLEffectConfig } from '../../web-gl.types';
import type { MediaLayout, ResolvedEffect } from './types';

function parseHexColor(color: string): number | null {
  const hex = color.trim().replace(/^#/, '');
  const normalized = hex.length === 3 ? [...hex].map((channel) => channel.repeat(2)).join('') : hex;

  if (!/^[\da-f]{6}$/i.test(normalized)) return null;

  return Number.parseInt(normalized, 16);
}

function hasOwnNumber(
  options: Record<string, number>,
  name: string,
  value: unknown,
): value is number {
  return typeof value === 'number' && Object.prototype.hasOwnProperty.call(options, name);
}

function copyNumericOptions(config: WebGLEffectConfig, options: Record<string, number>) {
  Object.entries(config).forEach(([name, value]) => {
    if (name === 'type') return;

    if (hasOwnNumber(options, name, value)) {
      options[name] = value;
    }
  });
}

function resolvePaletteOption(value: unknown, options: Record<string, number>) {
  const colorNames = ['color0', 'color1', 'color2', 'color3', 'color4', 'color5'];
  const defaultColor = 0xfcfcfc;
  if (value === undefined || value === 'source' || (Array.isArray(value) && value.length === 0)) {
    options.colorCount = -1;
    colorNames.forEach((name) => {
      options[name] = defaultColor;
    });
    return;
  }

  if (!Array.isArray(value)) return;

  const sourceColors = value;
  const colors = sourceColors
    .slice(0, colorNames.length)
    .map(parseHexColor)
    .filter((color): color is number => color !== null);

  if (colors.length === 0) {
    colors.push(defaultColor);
  }

  options.colorCount = colors.length;
  colorNames.forEach((name, index) => {
    options[name] = colors[Math.min(index, colors.length - 1)];
  });
}

function resolveStringOptions(config: WebGLEffectConfig, options: Record<string, number>) {
  const definition = effects[config.type];
  const stringOptions = 'stringOptions' in definition ? definition.stringOptions : undefined;
  if (!stringOptions) return;

  Object.entries(stringOptions).forEach(([name, schema]) => {
    const value = (config as Record<string, unknown>)[name];
    if (schema === 'palette') {
      resolvePaletteOption(value, options);
      return;
    }

    if (typeof schema === 'object') {
      if (typeof value !== 'string') return;
      const optionIndex = schema.values.indexOf(value);
      if (optionIndex >= 0) options[name] = optionIndex;
      return;
    }

    if (typeof value !== 'string') return;
    const color = parseHexColor(value);
    if (color !== null) options[name] = color;
  });
}

export function resolveEffects(configs: WebGLEffectConfig[]): ResolvedEffect[] {
  return configs.map((config) => {
    const definition = effects[config.type];
    const options: Record<string, number> = { ...definition.defaults };
    copyNumericOptions(config, options);
    resolveStringOptions(config, options);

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

export function getContainerLayout(element: HTMLElement): MediaLayout | null {
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;

  const style = getComputedStyle(element);

  return {
    width: rect.width,
    height: rect.height,
    positionX: 0,
    positionY: 0,
    uvScaleX: 1,
    uvScaleY: 1,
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
