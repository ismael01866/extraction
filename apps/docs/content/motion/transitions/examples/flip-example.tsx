'use client';

import { useState } from 'react';

import { DecorativeBox } from '@/app/components';

import { Button, Flip, Stack } from 'extraction-ui';

export const FlipControlledExample = () => {
  const [active, setActive] = useState(false);

  return (
    <Stack className="items-start">
      <Flip active={active}>
        <Flip.Front>
          <DecorativeBox />
        </Flip.Front>
        <Flip.Back>
          <DecorativeBox className="rounded-full" />
        </Flip.Back>
      </Flip>
      <Button onClick={() => setActive((current) => !current)}>Toggle</Button>
    </Stack>
  );
};
