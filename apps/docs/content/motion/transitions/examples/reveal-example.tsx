'use client';

import { Fragment, type ReactNode, useState } from 'react';

import { DecorativeBox } from '@/app/components';

import { Button, InView, Reveal, ScrollArea, Stack, VStack } from 'extraction-ui';

export const RevealReplay = ({ children }: { children: ReactNode }) => {
  const [replay, setReplay] = useState(0);

  return (
    <VStack className="gap-4">
      <Fragment key={replay}>{children}</Fragment>
      <Button onClick={() => setReplay((current) => current + 1)}>Play</Button>
    </VStack>
  );
};

export const RevealControlledExample = () => {
  const [active, setActive] = useState(true);

  return (
    <Stack>
      <Reveal active={active}>
        <DecorativeBox />
      </Reveal>
      <Button onClick={() => setActive((current) => !current)}>Toggle</Button>
    </Stack>
  );
};

export const RevealInViewExample = () => (
  <ScrollArea className="h-40 max-h-80 w-full" type="always">
    <ScrollArea.Viewport>
      <ScrollArea.Content>
        <div>
          <div className="mb-40">Scroll to reveal the box.</div>
          <InView>
            {({ isInView }) => (
              <Reveal active={isInView}>
                <DecorativeBox />
              </Reveal>
            )}
          </InView>
        </div>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar>
      <ScrollArea.Thumb />
    </ScrollArea.Scrollbar>
  </ScrollArea>
);
