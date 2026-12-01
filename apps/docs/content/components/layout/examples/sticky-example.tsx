'use client';

import { useState } from 'react';

import { DecorativeBox } from '@/app/components';

import { ScrollArea, Stack, Sticky } from 'extraction-ui';

export const StickyExample = () => {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  return (
    <ScrollArea className="h-56 max-h-72 w-full" type="always">
      <ScrollArea.Viewport ref={setViewport}>
        <ScrollArea.Content>
          <Stack className="h-120 pe-8">
            <Sticky root={viewport}>
              <DecorativeBox className="w-full" />
              <p className="mb-8 p-4">Scroll down. Each box sticks to the top.</p>
            </Sticky>
            <Sticky root={viewport}>
              <DecorativeBox className="palette-primary w-full" />
            </Sticky>
            <Sticky root={viewport}>
              <DecorativeBox className="palette-success w-full" />
            </Sticky>
          </Stack>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar>
        <ScrollArea.Thumb />
      </ScrollArea.Scrollbar>
    </ScrollArea>
  );
};
