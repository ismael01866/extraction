'use client';

import { useState } from 'react';

import { DecorativeBox } from '@/app/components';

import { Button, Crossfade, Stack } from 'extraction-ui';

export const CrossfadeControlledExample = () => {
  const [active, setActive] = useState(false);

  return (
    <Stack className="items-start">
      <Crossfade active={active}>
        <Crossfade.Item>
          <DecorativeBox />
        </Crossfade.Item>
        <Crossfade.Item>
          <DecorativeBox className="rounded-full" />
        </Crossfade.Item>
      </Crossfade>
      <Button onClick={() => setActive((current) => !current)}>Toggle</Button>
    </Stack>
  );
};
