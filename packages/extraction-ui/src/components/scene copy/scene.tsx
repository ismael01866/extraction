'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

import './scene.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { SceneRenderer } from './engine';
import { SceneContext } from './scene.context';
import type { SceneContextValue, SceneRootProps } from './scene.types';

export const SceneRoot = <T extends React.ElementType = 'div'>(props: SceneRootProps<T>) => {
  const { as, children, ref, ...rest } = props;

  const rootRef = useRef<HTMLElement>(null);
  const [renderer, setRenderer] = useState<SceneRenderer | null>(null);

  const setRootRef = useMemo(() => mergeRefs(rootRef, ref), [ref]);

  const context: SceneContextValue = useMemo(() => ({ renderer }), [renderer]);

  useEffect(() => {
    const container = rootRef.current;
    if (!container) return;

    const instance = new SceneRenderer();

    instance.mount(container);
    setRenderer(instance);

    return () => {
      instance.destroy();
    };
  }, []);

  return (
    <SceneContext.Provider value={context}>
      <Element as={as as React.ElementType<any>} ref={setRootRef} cssClassName="ex-scene" {...rest}>
        {children}
      </Element>
    </SceneContext.Provider>
  );
};

SceneRoot.displayName = 'Scene.Root';
