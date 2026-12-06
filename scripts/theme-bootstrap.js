(() => {
  try {
    const preference = localStorage.getItem('mp-theme');
    if (preference === 'light' || preference === 'dark') {
      document.documentElement.dataset.theme = preference;
    }
  } catch {
    // CSS follows the operating system if browser storage is unavailable.
  }
})();
