import type { Effect } from '../motion-host';
import { pointerDrift } from './pointer-drift';

const DRIFT = 0.018;

export const workHoverEffect: Effect = (root, { gsap, desktop }) => {
  const projects = [...root.querySelectorAll<HTMLElement>('#work .project')];
  if (!desktop) {
    for (const project of projects) {
      if (project.getBoundingClientRect().top < innerHeight) continue;
      const media = project.querySelector<HTMLElement>('.media');
      const title = project.querySelector<HTMLElement>('h3');
      if (!media || !title) continue;
      const scrollTrigger = { trigger: project, start: 'top bottom', end: 'top 35%', scrub: true };
      gsap.set(media, { scale: 0.92, transformOrigin: '50% 50%' });
      gsap.to(media, { scale: 1, ease: 'none', scrollTrigger });
      gsap.set(title, { x: -24 });
      gsap.to(title, { x: 0, ease: 'none', scrollTrigger });
    }
    return undefined;
  }
  const cleanups: (() => void)[] = [];
  projects.forEach((project, index) => {
    const media = project.querySelector<HTMLElement>('.media');
    const title = project.querySelector<HTMLElement>('h3');
    if (!media || !title) return;
    cleanups.push(pointerDrift(gsap, media, media, 0.3, (r) => [-DRIFT * r.width, -DRIFT * r.height]));
    gsap.set(title, { x: 0 });
    if (index === 0) {
      gsap.set(media, { scale: 0.9, transformOrigin: '50% 50%' });
      gsap.to(media, {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: project, start: 'top bottom', end: 'top 30%', scrub: true },
      });
    } else {
      gsap.set(media, { scale: 1 });
    }
  });
  return () => {
    for (const cleanup of cleanups) cleanup();
  };
};
