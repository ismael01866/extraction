'use client';

import { Fragment, type ReactNode, useState } from 'react';

import { Button, Counter, InView, ScrollArea, VStack } from 'extraction-ui';

export const InViewReplay = ({ children }: { children: ReactNode }) => {
  const [replay, setReplay] = useState(0);

  return (
    <VStack className="items-start gap-4">
      <Fragment key={replay}>{children}</Fragment>
      <Button type="button" onClick={() => setReplay((current) => current + 1)}>
        Play
      </Button>
    </VStack>
  );
};

export const InViewRenderPropExample = () => {
  return (
    <ScrollArea className="h-40 max-h-80 w-full" type="always">
      <ScrollArea.Viewport>
        <ScrollArea.Content>
          <div>
            <div className="mb-40">Scroll to reveal animation</div>
            <InView>
              {({ isInView }) => <Counter key={isInView ? 'in' : 'out'} value={1000} />}
            </InView>
          </div>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar>
        <ScrollArea.Thumb />
      </ScrollArea.Scrollbar>
    </ScrollArea>
  );
};
