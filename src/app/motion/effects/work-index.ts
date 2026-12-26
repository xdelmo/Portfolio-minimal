import type { Effect } from '../motion-host';
import { pointerDrift } from './pointer-drift';

const DRIFT = 0.018;

export const workIndexEffect: Effect = (root, { gsap, desktop }) => {
  if (!desktop) return undefined;
  const cleanups: (() => void)[] = [];
  for (const media of root.querySelectorAll<HTMLElement>('app-work-list .project .media')) {
    cleanups.push(pointerDrift(gsap, media, media, 0.3, (r) => [-DRIFT * r.width, -DRIFT * r.height]));
  }
  return () => {
    for (const cleanup of cleanups) cleanup();
  };
};
