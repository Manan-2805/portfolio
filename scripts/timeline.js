import { reducedMotion } from './motion.js';

export function initTimeline() {
  const timeline = document.querySelector('[data-timeline]');
  const events = [...timeline.children];
  let positions = [];
  let height = 1;
  let top = 0;
  let active = -1;
  let visible = false;
  let queued = false;

  function update() {
    queued = false;
    const offset = window.scrollY + innerHeight * 0.59 - top;
    const next = positions.findLastIndex((position) => position <= offset);
    if (active !== next) {
      events[active]?.removeAttribute('data-current');
      events[next]?.setAttribute('data-current', '');
      active = next;
    }
    const progress = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, offset / height));
    timeline.style.setProperty('--progress', String(progress));
  }

  function schedule() {
    if (!visible || queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  function measure() {
    const rect = timeline.getBoundingClientRect();
    top = rect.top + window.scrollY + 23;
    height = Math.max(1, rect.height - 48);
    positions = events.map((event) => event.offsetTop);
    schedule();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(timeline);
  new ResizeObserver(measure).observe(document.querySelector('#main'));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure, { passive: true });
  reducedMotion.addEventListener('change', schedule);
  measure();
}
