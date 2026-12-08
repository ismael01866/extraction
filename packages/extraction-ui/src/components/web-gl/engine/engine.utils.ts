export function isWithin(element: HTMLElement, image: HTMLImageElement) {
  return element === image || element.contains(image);
}

function getImageFitLayout(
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

export function getImageLayout(image: HTMLImageElement, element: HTMLElement) {
  const imageRect = image.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();

  const width = imageRect.width;
  const height = imageRect.height;
  const naturalWidth = image.naturalWidth;
  const naturalHeight = image.naturalHeight;

  if (!width || !height || !naturalWidth || !naturalHeight) return null;

  const style = getComputedStyle(image);
  const fitLayout = getImageFitLayout(style.objectFit, width, height, naturalWidth, naturalHeight);
  const positionX = imageRect.left - elementRect.left + width / 2 - element.clientWidth / 2;
  const positionY = -(imageRect.top - elementRect.top + height / 2 - element.clientHeight / 2);

  return {
    ...fitLayout,
    positionX,
    positionY,
    opacity: Number.parseFloat(style.opacity) || 0,
    radius: Math.max(0, Number.parseFloat(style.borderRadius) || 0),
  };
}
