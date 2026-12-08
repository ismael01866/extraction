import { DrillDownItemContextValue } from './drill-down.types';

export const EMPTY_PATH: string[] = [];

const KEY_SEPARATOR = '\u001f';

export function toKey(path: string[]) {
  return path.join(KEY_SEPARATOR);
}

export function getItemState(
  id: string,
  itemPath: string[],
  path: string[],
): DrillDownItemContextValue {
  const isOpen = itemPath.every((segment, index) => path[index] === segment);
  const isActive = isOpen && path.length === itemPath.length;

  let state: DrillDownItemContextValue['state'] = 'after';

  if (isActive) state = 'active';
  else if (isOpen) state = 'before';

  return {
    key: toKey(itemPath),
    path: itemPath,
    isOpen,
    state,
    triggerId: `${id}-trigger`,
    contentId: `${id}-content`,
  };
}
