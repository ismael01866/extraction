'use client';

import React, { ElementType, useContext, useEffect, useMemo, useRef, useState } from 'react';

import './fit-text.css';

import { mergeRefs } from '../../utils';
import { Element } from '../element';
import { FitTextContext } from './fit-text.context';
import { FitTextContentProps, FitTextProps, FitTextTargetProps } from './fit-text.types';

export const FitTextRoot = <T extends ElementType = 'svg'>(props: FitTextProps<T>) => {
  const { as = 'svg', children, style, ...rest } = props;

  const textRef = useRef<HTMLElement | null>(null);
  const [size, setSize] = useState<Record<string, any> | null>(null);

  const isCompound = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === FitTextContent,
  );

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      const { inlineSize: width, blockSize: height } = entry.borderBoxSize[0];
      if (!width || !height) return;

      setSize((prev) =>
        prev?.width === width && prev?.height === height ? prev : { width, height },
      );
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <FitTextContext.Provider value={textRef}>
      <Element
        as={as as ElementType<any>}
        cssClassName="ex-fit-text"
        {...rest}
        viewBox={size ? `0 0 ${size.width} ${size.height}` : '0 0 100 100'}
        style={{ opacity: size ? 1 : 0, ...style }}
      >
        {isCompound ? (
          children
        ) : (
          <FitTextContent>
            <FitTextTarget>{children}</FitTextTarget>
          </FitTextContent>
        )}
      </Element>
    </FitTextContext.Provider>
  );
};

FitTextRoot.displayName = 'FitText';

export const FitTextContent = <T extends ElementType = 'foreignObject'>(
  props: FitTextContentProps<T>,
) => {
  const { as = 'foreignObject', children, ...rest } = props;

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-fit-text-content"
      width="100%"
      height="100%"
      {...rest}
    >
      {children}
    </Element>
  );
};

FitTextContent.displayName = 'FitText.Content';

export const FitTextTarget = <T extends ElementType = 'div'>(props: FitTextTargetProps<T>) => {
  const { as = 'div', children, ref: forwardedRef, ...rest } = props;

  const textRef = useContext(FitTextContext);
  if (!textRef) throw new Error('FitText.Target must be used within FitText');

  const mergedRef = useMemo(() => mergeRefs(textRef, forwardedRef), [forwardedRef, textRef]);

  return (
    <Element
      as={as as ElementType<any>}
      cssClassName="ex-fit-text-target"
      ref={mergedRef}
      {...rest}
    >
      {children}
    </Element>
  );
};

FitTextTarget.displayName = 'FitText.Target';
