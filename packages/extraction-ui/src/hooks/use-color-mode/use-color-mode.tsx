'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

import { ColorMode, UseColorModeOptions } from './use-color-mode.types';

function disableTransitions(callback: () => void) {
  const html = document.documentElement;

  html.classList.add('ex-disable-transitions');

  callback();

  void html.offsetHeight;

  requestAnimationFrame(() => {
    html.classList.remove('ex-disable-transitions');
  });
}

function getDomColorMode(): ColorMode {
  const html = document.documentElement;

  if (html.classList.contains('dark')) return 'dark';
  if (html.classList.contains('light')) return 'light';

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyDomColorMode(mode: ColorMode) {
  disableTransitions(() => {
    const html = document.documentElement;

    html.classList.toggle('dark', mode === 'dark');
    html.classList.toggle('light', mode === 'light');
  });
}

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onStoreChange);

  return () => {
    observer.disconnect();
    media.removeEventListener('change', onStoreChange);
  };
}

const getServerSnapshot = (): ColorMode => 'light';

export const useColorMode = (options: UseColorModeOptions = {}) => {
  const { useClassList = true, onChange } = options;

  const domColorMode = useSyncExternalStore(subscribe, getDomColorMode, getServerSnapshot);
  const [localColorMode, setLocalColorMode] = useState<ColorMode | null>(null);

  const colorMode = useClassList ? domColorMode : (localColorMode ?? domColorMode);

  const setColorMode = useCallback(
    (mode: ColorMode) => {
      if (useClassList) {
        applyDomColorMode(mode);
      } else {
        setLocalColorMode(mode);
      }

      onChange?.(mode);
    },
    [onChange, useClassList],
  );

  const toggleColorMode = useCallback(() => {
    const current = useClassList ? getDomColorMode() : (localColorMode ?? getDomColorMode());

    setColorMode(current === 'dark' ? 'light' : 'dark');
  }, [setColorMode, useClassList, localColorMode]);

  return {
    colorMode,
    setColorMode,
    toggleColorMode,
  };
};
