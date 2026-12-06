import { element } from './dom.js';

export function initMedia() {
  const galleries = [...document.querySelectorAll('[data-project-media]')];
  if (!galleries.length || typeof HTMLDialogElement !== 'function') return;
  const dialog = element('dialog', { class: 'media-dialog', 'aria-label': 'Enlarged project screenshot' });
  const close = element('button', { type: 'button', class: 'button' }, ['Close image']);
  const previous = element('button', { type: 'button', class: 'button' }, ['Previous image']);
  const next = element('button', { type: 'button', class: 'button' }, ['Next image']);
  const image = element('img', { alt: '' });
  const caption = element('figcaption', { 'aria-live': 'polite' });
  const figure = element('figure', {}, [image, caption]);
  const actions = element('div', { class: 'media-dialog-actions' }, [close, previous, next]);
  dialog.append(actions, figure);
  document.body.append(dialog);
  let items = [];
  let index = 0;
  let opener;

  function show() {
    const link = items[index];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
  }

  function step(change) {
    index = (index + change + items.length) % items.length;
    show();
  }

  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('keydown', (event) => {
    if (!previous.hidden && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  for (const gallery of galleries) {
    const links = [...gallery.querySelectorAll('[data-enlarge]')];
    links.forEach((link, itemIndex) => link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      items = links;
      index = itemIndex;
      opener = link;
      previous.hidden = next.hidden = links.length < 2;
      show();
      dialog.showModal();
      close.focus();
    }));
  }
}
