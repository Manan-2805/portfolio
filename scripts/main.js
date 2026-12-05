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
