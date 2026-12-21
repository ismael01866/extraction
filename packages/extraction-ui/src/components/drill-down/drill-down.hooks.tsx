'use client';

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { DrillDownContext, DrillDownItemContext } from './drill-down.context';
import { DrillDownContextValue, DrillDownStateProps } from './drill-down.types';
import { EMPTY_PATH, toKey } from './drill-down.utils';

import { useControllableState } from '@radix-ui/react-use-controllable-state';

export function useDrillDownState(options: DrillDownStateProps) {
  const { path: pathProp, defaultPath = EMPTY_PATH, onPathChange } = options;

  const [path, setPathState] = useControllableState({
    prop: pathProp,
    defaultProp: defaultPath,
    onChange: onPathChange,
    caller: 'DrillDown',
  });

  const rootRef = useRef<HTMLElement | null>(null);
  const [viewport, setViewport] = useState<HTMLElement | null>(null);

  const contents = useRef(new Map<string, HTMLElement>());
  const triggers = useRef(new Map<string, HTMLElement>());

  const [previousLength, setPreviousLength] = useState(path.length);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  if (previousLength !== path.length) {
    setPreviousLength(path.length);
    setDirection(path.length < previousLength ? 'back' : 'forward');
  }

  const setPath = useCallback((next: string[]) => setPathState(next), [setPathState]);

  const pop = useCallback(
    () => setPathState((current = EMPTY_PATH) => (current.length ? current.slice(0, -1) : current)),
    [setPathState],
  );

  const reset = useCallback(
    () => setPathState((current = EMPTY_PATH) => (current.length ? EMPTY_PATH : current)),
    [setPathState],
  );

  const registerContent = useCallback((key: string, node: HTMLElement | null) => {
    if (node) contents.current.set(key, node);
    else contents.current.delete(key);
  }, []);

  const registerTrigger = useCallback((key: string, node: HTMLElement | null) => {
    if (node) triggers.current.set(key, node);
    else triggers.current.delete(key);
  }, []);

  const previousPath = useRef(path);

  useEffect(() => {
    const previous = previousPath.current;
    previousPath.current = path;

    if (toKey(previous) === toKey(path)) return;

    // Leave focus alone if the change came from outside the menu.
    const active = document.activeElement;
    if (active && active !== document.body && !rootRef.current?.contains(active)) return;

    const goingBack = path.length < previous.length;

    const target = goingBack
      ? triggers.current.get(toKey(previous.slice(0, path.length + 1)))
      : contents.current.get(toKey(path));

    target?.focus({ preventScroll: true });
  }, [path]);

  const context = useMemo<DrillDownContextValue>(
    () => ({
      path,
      direction,
      viewport,
      setPath,
      pop,
      reset,
      registerContent,
      registerTrigger,
    }),
    [path, direction, viewport, setPath, pop, reset, registerContent, registerTrigger],
  );

  return { context, rootRef, setViewport };
}

export function useDrillDownContext(consumer: string) {
  const context = useContext(DrillDownContext);

  if (!context) throw new Error(`${consumer} must be used within <DrillDown>`);

  return context;
}

export function useDrillDownItemContext(consumer: string) {
  const context = useContext(DrillDownItemContext);

  if (!context) throw new Error(`${consumer} must be used within <DrillDown.Item>`);

  return context;
}

export function useDrillDown() {
  const { path, setPath, pop, reset } = useDrillDownContext('useDrillDown');

  return { path, depth: path.length, setPath, pop, reset };
}
