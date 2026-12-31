'use client';

import { useState } from 'react';

import { DecorativeBox } from '@/app/components';

import { Button, Slide, Stack } from 'extraction-ui';

export const SlideControlledExample = () => {
  const [active, setActive] = useState(false);

  return (
    <Stack className="items-start">
      <Slide active={active} direction="left">
        <Slide.Item>
          <DecorativeBox />
        </Slide.Item>
        <Slide.Item>
          <DecorativeBox className="rounded-full" />
        </Slide.Item>
      </Slide>
      <Button onClick={() => setActive((current) => !current)}>Toggle</Button>
    </Stack>
  );
};
