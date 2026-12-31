import React, { ElementType } from 'react';

import './slide.css';

import { Element } from '../element';
import { SlideItemProps, SlideProps } from './slide.types';

export const SlideRoot = <T extends ElementType = 'div'>(props: SlideProps<T>) => {
  const { as = 'div', active, children, direction = 'up', ...rest } = props;

  const isCompound = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === SlideItem,
  );

  return (
    <Element
      as={as as ElementType}
      cssClassName="ex-slide"
      data-active={active}
      data-direction={direction}
      {...rest}
    >
      {isCompound ? (
        children
      ) : (
        <>
          <SlideItem>{children}</SlideItem>
          <SlideItem aria-hidden>{children}</SlideItem>
        </>
      )}
    </Element>
  );
};

SlideRoot.displayName = 'Slide';

export const SlideItem = <T extends ElementType = 'div'>(props: SlideItemProps<T>) => {
  const { as = 'div', ...rest } = props;

  return <Element as={as as ElementType} cssClassName="ex-slide-item" {...rest} />;
};

SlideItem.displayName = 'Slide.Item';
