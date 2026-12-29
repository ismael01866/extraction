'use client';

import { useState } from 'react';

import { Box, Button, Crossfade, Flip, Reveal, Slide, VStack } from 'extraction-ui';

export const MotionEffectControls = ({ effect }: { effect: 'slide' | 'crossfade' | 'flip' | 'reveal' }) => {
  const [active, setActive] = useState(false);
  const first = <Box className='size-12 rounded-full bg-primary' />;
  const second = <Box className='size-12 rounded-md bg-accent' />;

  return (
    <VStack className='items-start gap-4'>
      {effect === 'slide' && (
        <Slide active={active} direction='left'>
          <Slide.Item>{first}</Slide.Item>
          <Slide.Item>{second}</Slide.Item>
        </Slide>
      )}
      {effect === 'crossfade' && (
        <Crossfade active={active}>
          <Crossfade.Item>{first}</Crossfade.Item>
          <Crossfade.Item>{second}</Crossfade.Item>
        </Crossfade>
      )}
      {effect === 'flip' && (
        <Flip active={active} axis='y'>
          <Flip.Front>{first}</Flip.Front>
          <Flip.Back>{second}</Flip.Back>
        </Flip>
      )}
      {effect === 'reveal' && <Reveal active={active} direction='left'>{second}</Reveal>}
      <Button type='button' aria-pressed={active} onClick={() => setActive((current) => !current)}>
        Toggle
      </Button>
    </VStack>
  );
};
