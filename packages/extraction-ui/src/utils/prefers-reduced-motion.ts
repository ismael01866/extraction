const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  if (!window.matchMedia(REDUCED_MOTION_QUERY).matches) return false;

  const option = getComputedStyle(document.documentElement)
    .getPropertyValue('--ex-options-enable-reduced-motion')
    .trim();

  return option !== '0';
}

export function subscribeToReducedMotionChange(listener: (reducedMotion: boolean) => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }

  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  const onChange = () => listener(prefersReducedMotion());

  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
