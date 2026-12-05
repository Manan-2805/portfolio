(() => {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const mobile = matchMedia('(max-width: 52rem)');
  const links = [...nav.querySelectorAll('a')];
  let open = false;

  function setMenu(value, restoreFocus = false) {
    open = value && mobile.matches;
    header.toggleAttribute('data-menu-open', open);
    nav.hidden = mobile.matches && !open;
    menu.hidden = !mobile.matches;
    menu.setAttribute('aria-expanded', String(open));
    if (restoreFocus) menu.focus();
  }

  header.dataset.enhanced = '';
  setMenu(false);
  mobile.addEventListener('change', () => {
    const focusInNav = nav.contains(document.activeElement);
    const menuFocused = document.activeElement === menu;
    setMenu(false, mobile.matches && focusInNav);
    if (!mobile.matches && menuFocused) links[0].focus();
  });
  menu.addEventListener('click', () => setMenu(!open));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) setMenu(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (open && !header.contains(event.target)) {
      setMenu(false, nav.contains(document.activeElement));
    }
  });
  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!open || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setMenu(false);
      const section = document.querySelector(link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    });
  });
})();
