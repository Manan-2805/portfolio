'use strict';

const root = document.documentElement;
const toggle = document.querySelector('.theme-toggle');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'mp-theme';

function readTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

let theme = readTheme();

function applyTheme() {
  if (theme) {
    root.dataset.theme = theme;
  } else {
    delete root.dataset.theme;
  }

  const isDark = theme ? theme === 'dark' : systemTheme.matches;
  toggle.setAttribute('aria-pressed', String(isDark));
}

toggle.addEventListener('click', () => {
  theme = toggle.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  applyTheme();

  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // Keep the selected theme for this visit when storage is unavailable.
  }
});

systemTheme.addEventListener('change', applyTheme);
applyTheme();
toggle.hidden = false;
