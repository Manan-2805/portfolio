import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initMotion } from './motion.js';
import { initTimeline } from './timeline.js';
import { initContact } from './contact.js';

initTheme();
initContact();

if ('IntersectionObserver' in window && 'ResizeObserver' in window) {
  initNavigation();
  initMotion();
  initTimeline();
}

function enhanceWhenNear(selector, load) {
  const target = document.querySelector(selector);
  if (!target) return;
  const enhance = () => load(target).catch(() => {
    // Semantic content and navigation still work if an enhancement fails.
  });

  if (!('IntersectionObserver' in window)) {
    enhance();
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    enhance();
  }, { rootMargin: '180px' });
  observer.observe(target.parentElement);
}

enhanceWhenNear('[data-architecture-ui]', async (root) => {
  const { initArchitecture } = await import('./architecture.js');
  initArchitecture(root);
});
enhanceWhenNear('[data-pipeline-ui]', async (root) => {
  const { initPipeline } = await import('./pipeline.js');
  initPipeline(root);
});
enhanceWhenNear('[data-terminal]', async (root) => {
  const { initTerminal } = await import('./terminal.js');
  initTerminal(root);
});

if (document.querySelector('[data-project-media]')) {
  import('./media.js').then(({ initMedia }) => initMedia()).catch(() => {
    // Each screenshot remains a normal link to the image.
  });
}

// At rest the header sits above the content. Load the lens as content starts to pass under it,
// or when the visitor approaches the controls directly.
const lens = document.querySelector('[data-optical="navigation"]');
const lensIntent = new window.AbortController();
function enhanceOpticalSurfaces() {
  lensIntent.abort();
  import('./optics.js').then(({ initOptics }) => initOptics()).catch(() => {
    // The glass stays frosted or solid if the enhancement is unavailable.
  });
}

function checkLensPosition() {
  if (window.scrollY > 24) enhanceOpticalSurfaces();
}

if (lens) {
  const { signal } = lensIntent;
  lens.addEventListener('pointerenter', enhanceOpticalSurfaces, { signal });
  lens.addEventListener('focusin', enhanceOpticalSurfaces, { signal });
  window.addEventListener('scroll', checkLensPosition, { passive: true, signal });
  checkLensPosition();
}
