import type { Effect } from '../motion-host';
import { pointerDrift } from './pointer-drift';

const DRIFT = 0.018;

export const workHoverEffect: Effect = (root, { gsap, desktop }) => {
  if (!desktop) {
    for (const project of root.querySelectorAll<HTMLElement>('#work .project')) {
      if (project.getBoundingClientRect().top < innerHeight) continue;
      const media = project.querySelector<HTMLElement>('.media');
      const title = project.querySelector<HTMLElement>('h3');
      if (!media || !title) continue;
      const scrollTrigger = { trigger: project, start: 'top bottom', end: 'top 40%', scrub: true };
      gsap.set(media, { transformPerspective: 900, rotationX: 14, rotationY: 0, transformOrigin: '50% 100%' });
      gsap.to(media, { rotationX: 0, ease: 'none', scrollTrigger });
      gsap.set(title, { x: -24 });
      gsap.to(title, { x: 0, ease: 'none', scrollTrigger });
    }
    return undefined;
  }
  const cleanups: (() => void)[] = [];
  for (const project of root.querySelectorAll<HTMLElement>('#work .project')) {
    const media = project.querySelector<HTMLElement>('.media');
    const title = project.querySelector<HTMLElement>('h3');
    if (!media || !title) continue;
    cleanups.push(pointerDrift(gsap, media, media, 0.3, (r) => [-DRIFT * r.width, -DRIFT * r.height]));
    // reset mobile tilt and slide if the window was a phone one a moment ago (issue #109, see motion-host.ts); the
    // hover nudge itself is CSS, stepped like every other hover (work-list.scss, issue #521)
    gsap.set(media, { transformPerspective: 900, rotationX: 0, rotationY: 0 });
    gsap.set(title, { x: 0 });
  }
  return () => {
    for (const cleanup of cleanups) cleanup();
  };
};
