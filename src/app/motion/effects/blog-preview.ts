import type { Effect } from '../motion-host';
import { clearDrift, pointerDrift } from './pointer-drift';

const DRIFT_X = 12;
const DRIFT_Y = 16;

/**
 * Desktop: hovering a blog index row linked to a project shifts its `.post-preview` card gently with the pointer
 * through `--px` and `--py`. Phones and reduced motion leave the static layout untouched.
 */
export const blogPreviewEffect: Effect = (root, { gsap, desktop }) => {
  const previews = [...root.querySelectorAll<HTMLElement>('.posts .post-preview')];
  if (!desktop) {
    for (const preview of previews) clearDrift(preview);
    return undefined;
  }

  const cleanups: (() => void)[] = [];
  for (const item of root.querySelectorAll<HTMLElement>('.posts .post-item')) {
    const preview = item.querySelector<HTMLElement>('.post-preview');
    if (!preview) continue;
    cleanups.push(pointerDrift(gsap, item, preview, 0.25, () => [DRIFT_X, DRIFT_Y]));
  }

  return () => {
    for (const cleanup of cleanups) cleanup();
  };
};
