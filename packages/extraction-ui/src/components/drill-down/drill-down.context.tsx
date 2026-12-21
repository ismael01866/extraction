import { createContext } from 'react';

import { DrillDownContextValue, DrillDownItemContextValue } from './drill-down.types';
import { EMPTY_PATH } from './drill-down.utils';

export const DrillDownContext = createContext<DrillDownContextValue | null>(null);

export const DrillDownItemContext = createContext<DrillDownItemContextValue | null>(null);

export const DrillDownLevelContext = createContext<string[]>(EMPTY_PATH);
