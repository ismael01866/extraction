import { createContext } from 'react';

export const SlideContext = createContext<{ active: boolean } | null>(null);
export const SlideItemIndexContext = createContext(0);
