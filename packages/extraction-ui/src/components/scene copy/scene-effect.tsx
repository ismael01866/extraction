'use client';

import React, { useEffect, useMemo, useRef } from 'react';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { SceneTransform } from './engine';
import { effects } from './engine/effects';
import { useSceneContext } from './scene.hooks';
import type { SceneEffectDefinition, SceneEffectProps } from './scene.types';

export const SceneEffect = <T extends React.ElementType = 'div'>(props: SceneEffectProps<T>) => {
  const { as, asChild, children, effect, ref, ...rest } = props;

  if (children && (!React.isValidElement(children) || children.type === React.Fragment)) {
    throw new Error(
      'Scene.Effect requires a single DOM element as its child. Fragments are not supported.',
    );
  }

  const rootRef = useRef<HTMLElement>(null);
  const setRootRef = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const effectRef = useRef(effect);

  const { renderer } = useSceneContext();

  useEffect(() => {
    effectRef.current = effect;
  }, [effect]);

  useEffect(() => {
    const container = rootRef.current;
    const element = asChild ? container : container?.firstElementChild;

    if (!(element instanceof HTMLElement) || !renderer || effectRef.current.length === 0) {
      return;
    }

    const transform = new SceneTransform(element);
    const lifecycles: ReturnType<SceneEffectDefinition<(typeof effect)[number]>['init']>[] = [];

    try {
      effectRef.current.forEach((config) => {
        const definition = effects[config.type] as SceneEffectDefinition<typeof config>;

        lifecycles.push(
          definition.init(
            {
              element,
              renderer: renderer.renderer,
              transform,
            },
            config,
          ),
        );
      });
    } catch (error) {
      lifecycles.forEach((lifecycle) => lifecycle.destroy?.());
      transform.destroy();
      throw error;
    }

    const removeFrameCallback = renderer.addFrameCallback((time) => {
      lifecycles.forEach((lifecycle) => lifecycle.update?.(time));
    });

    return () => {
      removeFrameCallback();
      lifecycles.forEach((lifecycle) => lifecycle.destroy?.());
      transform.destroy();
    };
  }, [asChild, renderer]);

  return (
    <Element
      as={as as React.ElementType<any>}
      ref={setRootRef}
      asChild={asChild}
      cssClassName="ex-scene-effect"
      {...rest}
    >
      {children}
    </Element>
  );
};

SceneEffect.displayName = 'Scene.Effect';
