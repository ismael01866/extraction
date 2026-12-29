'use client';

import React, { type ElementType } from 'react';

import './crossfade.css';

import { MotionPair } from '../motion-pair/motion-pair';
import type { CrossfadeProps } from './crossfade.types';

export const CrossfadeRoot = <T extends ElementType = 'div'>(props: CrossfadeProps<T>) => (
  <MotionPair {...props} effect='crossfade' />
);

CrossfadeRoot.displayName = 'Crossfade';
