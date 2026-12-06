export const projectCards = () => [...document.querySelectorAll('[data-project]')];

export const getProject = (id) => projectCards().find((card) => card.dataset.project === id);

export function projectContent(card) {
  return {
    name: card.querySelector('h3').textContent.trim(),
    summary: card.querySelector('.project-intro').textContent.trim(),
    stack: [...card.querySelectorAll('.tags li')].map((tag) => tag.textContent.trim()),
    href: card.querySelector('.source-link').href,
  };
}
