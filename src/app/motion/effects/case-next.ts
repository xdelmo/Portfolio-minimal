import type { Effect } from '../motion-host';
import { clearDrift, pointerDrift } from './pointer-drift';

const DRIFT = 0.018;

/**
 * Case study footer link to the next project: phones tip the card back below the fold and straighten it on scroll;
 * desktop lifts it gently into view and drifts `.next-media` against the mouse pointer through `--px` and `--py`.
 */
export const caseNextEffect: Effect = (root, { gsap, desktop }) => {
  const card = root.querySelector<HTMLElement>('.more .next');
  if (!card) return undefined;
  const media = card.querySelector<HTMLElement>('.next-media');

  if (!desktop) {
    if (media) clearDrift(media);
    gsap.set(card, { transformPerspective: 900, rotationX: 0, y: 0 });
    if (card.getBoundingClientRect().top >= innerHeight) {
      gsap.set(card, { transformPerspective: 900, rotationX: 10, y: 24, transformOrigin: '50% 100%' });
      gsap.to(card, {
        rotationX: 0,
        y: 0,
        ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'clamp(bottom-=8 bottom)', scrub: true },
      });
    }
    return undefined;
  }

  gsap.set(card, { transformPerspective: 900, rotationX: 0, y: 0 });
  if (card.getBoundingClientRect().top >= innerHeight) {
    gsap.set(card, { y: 24 });
    gsap.to(card, {
      y: 0,
      ease: 'none',
      scrollTrigger: { trigger: card, start: 'top bottom', end: 'clamp(bottom-=8 bottom)', scrub: true },
    });
  }

  if (!media) return undefined;
  return pointerDrift(gsap, media, media, 0.3, (r) => [-DRIFT * r.width, -DRIFT * r.height]);
};
