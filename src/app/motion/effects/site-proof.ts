import type { Effect } from '../motion-host';

const CELL = 8;

export const siteProofEffect: Effect = (root, { ScrollTrigger }) => {
  const course = root.querySelector<HTMLElement>('#proof .course');
  const change = course?.querySelector<HTMLElement>('.change');
  if (!course || !change) return undefined;
  const gates = [...course.querySelectorAll<HTMLElement>('.gate')];
  let end = 0;
  let opensAt: number[] = [];
  let last = -1;
  const measure = (): void => {
    end = course.offsetHeight - 24 - change.offsetHeight / 2;
    opensAt = gates.map((gate) => gate.offsetTop - change.offsetHeight);
  };
  const move = (progress: number): void => {
    const y = progress === 1 ? end : Math.floor((progress * end) / CELL) * CELL;
    if (y === last) return;
    last = y;
    course.style.setProperty('--y', `${String(y)}px`);
    gates.forEach((gate, i) => gate.classList.toggle('is-ahead', y < opensAt[i]));
  };
  measure();
  const trigger = ScrollTrigger.create({
    trigger: course,
    start: 'top 60%',
    end: 'bottom 60%',
    onUpdate: (self) => { move(self.progress); },
    onRefresh: (self) => {
      measure();
      last = -1;
      move(self.progress);
    },
  });
  move(trigger.progress);
  return () => {
    trigger.kill();
    course.style.removeProperty('--y');
    for (const gate of gates) gate.classList.remove('is-ahead');
  };
};
