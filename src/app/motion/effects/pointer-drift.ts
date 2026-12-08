import type { Effect } from '../motion-host';

type Gsap = Parameters<Effect>[1]['gsap'];

export function clearDrift(target: HTMLElement): void {
  target.style.removeProperty('--px');
  target.style.removeProperty('--py');
}

export function pointerDrift(
  gsap: Gsap,
  zone: HTMLElement,
  target: HTMLElement,
  duration: number,
  range: (rect: DOMRect) => readonly [number, number],
): () => void {
  const toX = gsap.quickTo(target, '--px', { duration, ease: 'power3.out' });
  const toY = gsap.quickTo(target, '--py', { duration, ease: 'power3.out' });

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = zone.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    const [rx, ry] = range(r);
    toX(nx * rx);
    toY(ny * ry);
  };

  const onLeave = () => {
    toX(0);
    toY(0);
  };

  zone.addEventListener('pointermove', onMove, { passive: true });
  zone.addEventListener('pointerleave', onLeave);
  return () => {
    zone.removeEventListener('pointermove', onMove);
    zone.removeEventListener('pointerleave', onLeave);
    gsap.killTweensOf(target, '--px,--py');
    clearDrift(target);
  };
}
