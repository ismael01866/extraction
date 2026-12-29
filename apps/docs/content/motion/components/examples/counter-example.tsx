'use client';

import { Fragment, ReactNode, useState } from 'react';

import { Button, Counter, Grid, HStack, VStack } from 'extraction-ui';

export const CounterReplay = ({ children }: { children: ReactNode }) => {
  const [replay, setReplay] = useState(0);

  return (
    <VStack className="gap-4">
      <Fragment key={replay}>{children}</Fragment>
      <Button onClick={() => setReplay((current) => current + 1)}>Play</Button>
    </VStack>
  );
};

export const CounterFormatterExample = () => {
  return <Counter value={1000} formatter={(value) => Math.round(value).toLocaleString()} />;
};

export const CounterControlsExample = () => {
  const [count, setCount] = useState({ value: 0, step: 0 });

  const { value, step } = count;
  const previous = value - step;

  const changeCount = (amount: number) => {
    setCount((current) => ({ value: current.value + amount, step: amount }));
  };

  return (
    <HStack className="gap-x-4">
      <Button onClick={() => changeCount(-1)}>-</Button>
      <Grid key={value} className="min-w-[2ch] overflow-hidden text-center *:[grid-area:1/1]">
        <Counter
          aria-hidden="true"
          className={`animate-out anim-fill-both ${step > 0 ? 'slide-to-top' : 'slide-to-bottom'}`}
          value={previous}
          initialValue={previous}
        />
        <Counter
          className={`animate-in anim-fill-both ${step > 0 ? 'slide-from-bottom' : 'slide-from-top'}`}
          value={value}
          initialValue={value}
        />
      </Grid>
      <Button onClick={() => changeCount(1)}>+</Button>
    </HStack>
  );
};
