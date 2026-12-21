import { ElementType, MouseEventHandler } from 'react';

import { ButtonProps } from '../button';
import { ElementProps, MergeElementProps } from '../element';

export type DrillDownProps<T extends ElementType> = MergeElementProps<
  ElementProps<T>,
  DrillDownStateProps & { asChild?: never }
>;

export type DrillDownListProps<T extends ElementType> = ElementProps<T>;

export type DrillDownItemProps<T extends ElementType> = MergeElementProps<
  ElementProps<T>,
  { value?: string }
>;

export type DrillDownTriggerProps<T extends ElementType> = MergeElementProps<
  ButtonProps<T>,
  { onClick?: MouseEventHandler<HTMLElement> }
>;

export type DrillDownContentProps<T extends ElementType> = ElementProps<T>;
export type DrillDownSectionProps<T extends ElementType> = ElementProps<T>;
export type DrillDownLinkProps<T extends ElementType> = ElementProps<T>;
export type DrillDownIconProps<T extends ElementType> = ElementProps<T>;

export type DrillDownBackProps<T extends ElementType> = MergeElementProps<
  ButtonProps<T>,
  { onClick?: MouseEventHandler<HTMLElement> }
>;

export type DrillDownStateProps = {
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[]) => void;
};

export type DrillDownContextValue = {
  path: string[];
  direction: 'forward' | 'back';
  viewport: HTMLElement | null;
  setPath: (path: string[]) => void;
  pop: () => void;
  reset: () => void;
  registerContent: (key: string, node: HTMLElement | null) => void;
  registerTrigger: (key: string, node: HTMLElement | null) => void;
};

export type DrillDownItemContextValue = {
  key: string;
  path: string[];
  isOpen: boolean;
  state: 'active' | 'before' | 'after';
  triggerId: string;
  contentId: string;
};
