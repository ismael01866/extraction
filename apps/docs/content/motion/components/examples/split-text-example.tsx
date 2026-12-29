'use client';

import { Fragment, type ReactNode, useState } from 'react';

import { Button, Stack } from 'extraction-ui';

export const SplitTextReplay = ({ children }: { children: ReactNode }) => {
  const [replay, setReplay] = useState(0);

  return (
    <Stack className="items-start gap-4">
      <Fragment key={replay}>{children}</Fragment>
      <Button onClick={() => setReplay((current) => current + 1)}>Play</Button>
    </Stack>
  );
};
