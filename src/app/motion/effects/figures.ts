import type { Effect } from '../motion-host';

export const figuresEffect: Effect = (root, { gsap, ScrollTrigger }) => {
  const els = [...root.querySelectorAll<HTMLElement>('#about .figure-value')];
  if (!els.length) return undefined;
  const finals = els.map((el) => el.textContent);
  const trigger = ScrollTrigger.create({
    trigger: '#about .figures',
    start: 'top bottom',
    once: true,
    onEnter: () => {
      els.forEach((el, i) => {
        const [, pre = '', digits = '0', unit = ''] = /^(\D*)(\d+)(\D*)$/.exec(finals[i]) ?? [];
        const thousands = unit === 'M';
        const counter = { n: 0 };
        gsap.to(counter, {
          n: Number(digits) * (thousands ? 1000 : 1),
          duration: 0.8,
          delay: 0.1 * i,
          ease: 'power2.out',
          onUpdate: () => {
            const n = Math.round(counter.n);
            // €1000K would be wider than both its neighbours and shift the page (issue #579): it is already €1M
            if (thousands && n >= 1000) el.textContent = finals[i];
            else el.textContent = thousands ? `${pre}${String(n)}K` : `${pre}${String(n)}${unit}`;
          },
          onComplete: () => {
            el.textContent = finals[i];
          },
        });
      });
    },
  });
  return () => {
    trigger.kill();
    els.forEach((el, i) => (el.textContent = finals[i]));
  };
};
