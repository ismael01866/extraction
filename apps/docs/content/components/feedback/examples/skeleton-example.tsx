'use client';

import { useState } from 'react';

import { Button, Skeleton, Text, VStack } from 'extraction-ui';

export const SkeletonExample = () => {
  const [loading, setLoading] = useState(true);

  return (
    <VStack className="w-80">
      <Skeleton loading={loading}>
        <Text>{`The quick brown fox jumps over the lazy dog.`}</Text>
      </Skeleton>
      <Button className="w-full" onClick={() => setLoading(!loading)}>
        Toggle
      </Button>
    </VStack>
  );
};
