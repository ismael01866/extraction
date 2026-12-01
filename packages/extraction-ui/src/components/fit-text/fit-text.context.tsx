import { RefObject, createContext } from 'react';

export const FitTextContext = createContext<RefObject<HTMLElement | null> | null>(null);
