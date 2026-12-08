// 'use client';

// import React, { ElementType, MouseEvent, useCallback, useContext, useId, useMemo } from 'react';

// import { createPortal } from 'react-dom';

// import { BackButton } from '../back-button';
// import { Element } from '../element';
// import {
//   DrillDownContext,
//   DrillDownItemContext,
//   DrillDownLevelContext,
// } from './drill-down.context';
// import {
//   useDrillDownContext,
//   useDrillDownItemContext,
//   useDrillDownState,
// } from './drill-down.hooks';
// import {
//   DrillDownBackProps,
//   DrillDownContentProps,
//   DrillDownIconProps,
//   DrillDownItemProps,
//   DrillDownLinkProps,
//   DrillDownListProps,
//   DrillDownProps,
//   DrillDownSectionProps,
//   DrillDownTriggerProps,
// } from './drill-down.types';
// import { getItemState } from './drill-down.utils';

// export const DrillDownRoot = <T extends ElementType = 'nav'>(props: DrillDownProps<T>) => {
//   const { as = 'nav', children, path, defaultPath, onPathChange, ...rest } = props;

//   const { context, rootRef, setViewport } = useDrillDownState({ path, defaultPath, onPathChange });

//   const rootState = context.path.length === 0 ? 'active' : 'before';

//   return (
//     <DrillDownContext.Provider value={context}>
//       <Element
//         as={as as ElementType<any>}
//         cssClassName="ex-drill-down"
//         data-direction={context.direction}
//         ref={rootRef}
//         {...rest}
//       >
//         <div
//           className="ex-drill-down-content ex-drill-down-content-root"
//           data-state={rootState}
//           inert={rootState !== 'active'}
//         >
//           {children}
//         </div>

//         <div className="ex-drill-down-viewport" ref={setViewport} />
//       </Element>
//     </DrillDownContext.Provider>
//   );
// };

// DrillDownRoot.displayName = 'DrillDown';

// export const DrillDownList = <T extends ElementType = 'ul'>(props: DrillDownListProps<T>) => {
//   const { as = 'ul', children, ...rest } = props;

//   return (
//     <Element as={as as ElementType<any>} cssClassName="ex-drill-down-list" {...rest}>
//       {children}
//     </Element>
//   );
// };

// DrillDownList.displayName = 'DrillDown.List';

// export const DrillDownItem = <T extends ElementType = 'li'>(props: DrillDownItemProps<T>) => {
//   const { as = 'li', asChild = false, children, value, ...rest } = props;

//   const { path } = useDrillDownContext('DrillDown.Item');
//   const parentPath = useContext(DrillDownLevelContext);

//   const id = useId();
//   const itemValue = value ?? id;

//   const itemPath = useMemo(() => [...parentPath, itemValue], [parentPath, itemValue]);
//   const item = useMemo(() => getItemState(id, itemPath, path), [id, itemPath, path]);

//   return (
//     <DrillDownItemContext.Provider value={item}>
//       <Element
//         as={as as ElementType<any>}
//         asChild={asChild}
//         cssClassName="ex-drill-down-item"
//         data-state={item.isOpen ? 'open' : 'closed'}
//         {...rest}
//       >
//         {children}
//       </Element>
//     </DrillDownItemContext.Provider>
//   );
// };

// DrillDownItem.displayName = 'DrillDown.Item';

// export const DrillDownTrigger = <T extends ElementType = 'button'>(
//   props: DrillDownTriggerProps<T>,
// ) => {
//   const { as = 'button', asChild = false, children, onClick, ...rest } = props;

//   const { setPath, registerTrigger } = useDrillDownContext('DrillDown.Trigger');
//   const item = useDrillDownItemContext('DrillDown.Trigger');

//   const ref = useCallback(
//     (node: HTMLElement | null) => registerTrigger(item.key, node),
//     [registerTrigger, item.key],
//   );

//   const handleClick = (event: MouseEvent<HTMLElement>) => {
//     onClick?.(event);

//     if (!event.defaultPrevented) setPath(item.path);
//   };

//   return (
//     <Element
//       as={as as ElementType<any>}
//       asChild={asChild}
//       cssClassName="ex-drill-down-trigger"
//       id={item.triggerId}
//       type={as === 'button' ? 'button' : undefined}
//       aria-controls={item.contentId}
//       aria-expanded={item.isOpen}
//       data-state={item.isOpen ? 'open' : 'closed'}
//       onClick={handleClick}
//       ref={ref}
//       {...rest}
//     >
//       {children}
//     </Element>
//   );
// };

// DrillDownTrigger.displayName = 'DrillDown.Trigger';

// export const DrillDownContent = <T extends ElementType = 'div'>(
//   props: DrillDownContentProps<T>,
// ) => {
//   const { as = 'div', asChild = false, children, ...rest } = props;

//   const { viewport, registerContent } = useDrillDownContext('DrillDown.Content');
//   const item = useDrillDownItemContext('DrillDown.Content');

//   const ref = useCallback(
//     (node: HTMLElement | null) => registerContent(item.key, node),
//     [registerContent, item.key],
//   );

//   // Levels render into the root's viewport so they stack flat, whatever the JSX nesting.
//   if (!viewport) return null;

//   return createPortal(
//     <DrillDownLevelContext.Provider value={item.path}>
//       <Element
//         as={as as ElementType<any>}
//         asChild={asChild}
//         cssClassName="ex-drill-down-content"
//         id={item.contentId}
//         role="group"
//         tabIndex={-1}
//         aria-labelledby={item.triggerId}
//         data-state={item.state}
//         inert={item.state !== 'active'}
//         ref={ref}
//         {...rest}
//       >
//         {children}
//       </Element>
//     </DrillDownLevelContext.Provider>,
//     viewport,
//   );
// };

// DrillDownContent.displayName = 'DrillDown.Content';

// export const DrillDownSection = <T extends ElementType = 'div'>(
//   props: DrillDownSectionProps<T>,
// ) => {
//   const { as = 'div', children, ...rest } = props;

//   return (
//     <Element as={as as ElementType<any>} cssClassName="ex-drill-down-section" {...rest}>
//       {children}
//     </Element>
//   );
// };

// DrillDownSection.displayName = 'DrillDown.Section';

// export const DrillDownLink = <T extends ElementType = 'a'>(props: DrillDownLinkProps<T>) => {
//   const { as = 'a', asChild = false, children, ...rest } = props;

//   return (
//     <Element
//       as={as as ElementType<any>}
//       asChild={asChild}
//       cssClassName="ex-drill-down-link"
//       {...rest}
//     >
//       {children}
//     </Element>
//   );
// };

// DrillDownLink.displayName = 'DrillDown.Link';

// export const DrillDownIcon = <T extends ElementType = 'span'>(props: DrillDownIconProps<T>) => {
//   const { as = 'span', children, ...rest } = props;

//   return (
//     <Element as={as as ElementType<any>} cssClassName="ex-drill-down-icon" {...rest}>
//       {children ?? (
//         <svg className="ex-drill-down-icon-svg" viewBox="0 0 24 24">
//           <path d="m6 9 6 6 6-6"></path>
//         </svg>
//       )}
//     </Element>
//   );
// };

// DrillDownIcon.displayName = 'DrillDown.Icon';

// export const DrillDownBack = <T extends ElementType = 'button'>(props: DrillDownBackProps<T>) => {
//   const { as = 'button', asChild = false, children, onClick, ...rest } = props;

//   const { pop } = useDrillDownContext('DrillDown.Back');

//   const handleClick = (event: MouseEvent<HTMLElement>) => {
//     onClick?.(event);

//     if (!event.defaultPrevented) pop();
//   };

//   return children ? (
//     <Element
//       as={as as ElementType<any>}
//       asChild={asChild}
//       cssClassName="ex-drill-down-back"
//       type={as === 'button' ? 'button' : undefined}
//       onClick={handleClick}
//       {...rest}
//     >
//       {children}
//     </Element>
//   ) : (
//     <BackButton
//       className="ex-drill-down-back ex-drill-down-back-native"
//       onClick={handleClick}
//       {...rest}
//     />
//   );
// };

// DrillDownBack.displayName = 'DrillDown.Back';
