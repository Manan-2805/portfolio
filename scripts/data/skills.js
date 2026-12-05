export const skills = () => [...document.querySelectorAll('[data-skills] > div')].map((entry) => (
  entry.querySelector('dt').textContent.trim() + ': ' + entry.querySelector('dd').textContent.trim()
));
