'use client';

import React, { ElementType, useEffect, useRef, useState } from 'react';

import './counter.css';

import { prefersReducedMotion, subscribeToReducedMotionChange } from '../../utils';
import { Element } from '../element';
import { CounterProps } from './counter.types';

export const Counter = <T extends ElementType = 'span'>(props: CounterProps<T>) => {
  const { as = 'span', value = 0, initialValue = 0, decimals = 0, formatter, ...rest } = props;

  const progressRef = useRef<HTMLSpanElement>(null);
  const displayValueRef = useRef(initialValue);
  const [displayValue, setDisplayValue] = useState(initialValue);

  useEffect(() => {
    const startValue = displayValueRef.current;
    let frame: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cancel = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      if (timer !== undefined) clearTimeout(timer);
    };

    const update = (next: number) => {
      displayValueRef.current = next;
      setDisplayValue(next);
    };

    const finish = () => {
      cancel();
      update(value);
    };

    const unsubscribe = subscribeToReducedMotionChange((reducedMotion) => {
      if (reducedMotion) finish();
    });

    const element = progressRef.current;
    const animation = element?.getAnimations?.()[0];

    if (prefersReducedMotion() || !element || !animation || startValue === value) {
      finish();
    } else {
      animation.currentTime = 0;

      const tick = () => {
        const progress = Number.parseFloat(
          getComputedStyle(element).getPropertyValue('--ex-counter-progress'),
        );

        if (!Number.isFinite(progress)) {
          finish();
          return;
        }

        update(startValue + (value - startValue) * progress);

        if (animation.playState === 'finished' || animation.playState === 'idle') return;

        if (animation.playState === 'paused') {
          timer = setTimeout(tick, 100);
        } else {
          frame = requestAnimationFrame(tick);
        }
      };

      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancel();
      unsubscribe();
    };
  }, [value]);

  const content = formatter ? formatter(displayValue) : displayValue.toFixed(decimals);

  return (
    <Element as={as as ElementType} cssClassName="ex-counter" {...rest}>
      <span ref={progressRef} className="ex-counter-value">
        {content}
      </span>
    </Element>
  );
};

Counter.displayName = 'Counter';
