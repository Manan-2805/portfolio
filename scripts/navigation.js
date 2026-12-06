export function initNavigation() {
  const header = document.querySelector('.site-header');

  const floatingTop = document.querySelector('.floating-top');
  const links = [...header.querySelectorAll('nav a')];
  const sections = links.map((link) => document.querySelector(link.hash));
  let positions = [];
  let queued = false;
  let active = -1;

  function update() {
    queued = false;
    const current = window.scrollY;
    header.toggleAttribute('data-scrolled', current > 36);
    if (current < 550 && document.activeElement === floatingTop) {
      document.querySelector('#main').focus({ preventScroll: true });
    }
    const hideTop = current < 550;
    if (floatingTop.hidden !== hideTop) floatingTop.hidden = hideTop;
    const next = positions.findLastIndex((position) => position <= current + innerHeight * 0.31);
    if (next === active) return;
    links[active]?.removeAttribute('aria-current');
    links[next]?.setAttribute('aria-current', 'location');
    active = next;
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  function measure() {
    positions = sections.map((section) => section.getBoundingClientRect().top + window.scrollY);
    schedule();
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure, { passive: true });
  new ResizeObserver(measure).observe(document.querySelector('#main'));
  measure();
}
