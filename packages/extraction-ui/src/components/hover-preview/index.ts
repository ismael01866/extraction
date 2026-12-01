import { HoverPreviewContent, HoverPreviewRoot } from './hover-preview';

export type { HoverPreviewProps, HoverPreviewContentProps } from './hover-preview.types';

export const HoverPreview = Object.assign(HoverPreviewRoot, {
  Content: HoverPreviewContent,
});
