'use client';

import React, { type ElementType } from 'react';

import './flip.css';

import { MotionItem, MotionPair } from '../motion-pair/motion-pair';
import type { FlipFaceProps, FlipProps } from './flip.types';

export const FlipRoot = <T extends ElementType = 'div'>(props: FlipProps<T>) => (
  <MotionPair {...props} effect='flip' />
);

export const FlipFront = <T extends ElementType = 'div'>(props: FlipFaceProps<T>) => (
  <MotionItem {...props} side={0} />
);

export const FlipBack = <T extends ElementType = 'div'>(props: FlipFaceProps<T>) => (
  <MotionItem {...props} side={1} />
);

FlipRoot.displayName = 'Flip';
FlipFront.displayName = 'Flip.Front';
FlipBack.displayName = 'Flip.Back';
