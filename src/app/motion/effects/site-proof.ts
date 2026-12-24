import type { Effect } from '../motion-host';

const CELL = 8;

export const siteProofEffect: Effect = (root, { ScrollTrigger }) => {
  const course = root.querySelector<HTMLElement>('#proof .course');
  const change = course?.querySelector<HTMLElement>('.change');
  if (!course || !change) return undefined;
  const gates = [...course.querySelectorAll<HTMLElement>('.gate')];
  const move = (progress: number): void => {
    const end = course.offsetHeight - 24 - change.offsetHeight / 2;
    const y = progress === 1 ? end : Math.floor((progress * end) / CELL) * CELL;
    course.style.setProperty('--y', `${String(y)}px`);
    for (const gate of gates) gate.classList.toggle('is-ahead', y + change.offsetHeight < gate.offsetTop);
  };
  const trigger = ScrollTrigger.create({
    trigger: course,
    start: 'top 60%',
    end: 'bottom 60%',
    onUpdate: (self) => { move(self.progress); },
    onRefresh: (self) => { move(self.progress); },
  });
  move(trigger.progress);
  return () => {
    trigger.kill();
    course.style.removeProperty('--y');
    for (const gate of gates) gate.classList.remove('is-ahead');
  };
};
