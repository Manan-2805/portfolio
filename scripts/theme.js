const root = document.documentElement;
const choices = ['system', 'light', 'dark'];
const picker = document.querySelector('#theme-select');
let preference = root.dataset.theme || 'system';

export function setTheme(value) {
  if (!choices.includes(value)) return false;
  preference = value;
  if (value === 'system') delete root.dataset.theme;
  else root.dataset.theme = value;

  picker.value = value;
  try {
    localStorage.setItem('mp-theme', preference);
  } catch {
    // The in-memory choice remains active for the current visit.
  }
  return true;
}

export function initTheme() {
  picker.value = preference;
  picker.addEventListener('change', () => setTheme(picker.value));
  picker.closest('label').hidden = false;
}
