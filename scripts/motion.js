export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const canMove = () => !reducedMotion.matches && !document.hidden;

function entrance(element, delay = 0) {
  return element.animate(
    [{ opacity: 0.73, translate: '0 0.55rem' }, { opacity: 1, translate: '0 0' }],
    { duration: 650, delay, easing: 'cubic-bezier(.22,1,.36,1)' },
  );
}

export function initMotion() {
  const hero = document.querySelector('.hero');
  const tech = document.querySelector('.technology-viewport');
  const pause = document.querySelector('.motion-toggle');
  let atHero = false;
  let atTech = false;
  let paused = false;
  let idleUntil = 0;
  let animationFrame = 0;
  let lastTime = 0;
  let direction = 1;
  let position = 0;
  let maxScroll = 0;
  const entrances = new Set();
  const animated = [...hero.querySelectorAll('[data-hero-reveal]')];

  function runEntrance(element, delay) {
    const animation = entrance(element, delay);
    entrances.add(animation);
    animation.finished.then(
      () => entrances.delete(animation),
      () => entrances.delete(animation),
    );
  }

  function tick(time) {
    if (!canMove() || paused || !atTech || tech.matches(':focus-within, :hover')) {
      animationFrame = 0;
      lastTime = 0;
      return;
    }

    if (time >= idleUntil) {
      const elapsed = lastTime ? Math.min(time - lastTime, 36) : 0;
      const next = position + direction * elapsed * 0.022;
      position = Math.max(0, Math.min(maxScroll, next));
      tech.scrollLeft = position;
      if (next < 0 || next > maxScroll) {
        direction *= -1;
        idleUntil = time + 850;
      }
    }
    lastTime = time;
    animationFrame = requestAnimationFrame(tick);
  }

  function sync() {
    const playing = canMove();
    hero.toggleAttribute('data-moving', playing && atHero);
    pause.hidden = reducedMotion.matches || maxScroll <= 0;
    if (!playing) {
      for (const animation of entrances) animation.cancel();
    }

    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastTime = 0;
    if (playing && atTech && !paused && !tech.matches(':focus-within, :hover') && !pause.hidden) {
      position = tech.scrollLeft;
      idleUntil = performance.now() + 550;
      animationFrame = requestAnimationFrame(tick);
    }
  }

  const regions = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === hero) atHero = entry.isIntersecting;
      else atTech = entry.isIntersecting;
    }
    sync();
  });
  regions.observe(hero);
  regions.observe(tech);

  if (canMove() && animated[0].getBoundingClientRect().top < innerHeight) {
    animated.forEach((element, index) => runEntrance(element, index * 55));
  }
  const reveals = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    visible.forEach(({ target }, index) => {
      reveals.unobserve(target);
      if (canMove()) runEntrance(target, Math.min(index, 4) * 50);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveals.observe(element));

  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    sync();
  });
  ['pointerenter', 'pointerleave', 'focusin', 'focusout', 'pointercancel'].forEach((type) => {
    tech.addEventListener(type, () => requestAnimationFrame(sync));
  });
  tech.addEventListener('pointerdown', () => {
    // Swiping or dragging makes the strip manual until the visitor resumes it.
    if (paused || !atTech || pause.hidden) return;
    paused = true;
    pause.setAttribute('aria-pressed', 'true');
    sync();
  });
  tech.addEventListener('wheel', (event) => {
    if (paused || event.deltaX === 0 || pause.hidden) return;
    paused = true;
    pause.setAttribute('aria-pressed', 'true');
    sync();
  }, { passive: true });
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  function measureStrip() {
    maxScroll = tech.scrollWidth - tech.clientWidth;
    sync();
  }

  const stripObserver = new ResizeObserver(measureStrip);
  stripObserver.observe(tech);
  stripObserver.observe(tech.firstElementChild);
  measureStrip();

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    let bounds = null;
    let frame = 0;
    let point;

    function reset() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      bounds = null;
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    }

    card.addEventListener('pointerenter', (event) => {
      if (!canMove() || !finePointer.matches || event.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      bounds = { left: rect.left + window.scrollX, top: rect.top + window.scrollY, width: rect.width, height: rect.height };
    });
    card.addEventListener('pointermove', (event) => {
      if (!bounds) return;
      point = [event.pageX, event.pageY];
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const x = Math.max(-1, Math.min(1, (point[0] - bounds.left) / bounds.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (point[1] - bounds.top) / bounds.height * 2 - 1));
        card.style.setProperty('--tilt-x', String(-y * 2.1) + 'deg');
        card.style.setProperty('--tilt-y', String(x * 2.4) + 'deg');
      });
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    new ResizeObserver(reset).observe(card);
    reducedMotion.addEventListener('change', reset);
    finePointer.addEventListener('change', reset);
    document.addEventListener('visibilitychange', reset);
  });
}
