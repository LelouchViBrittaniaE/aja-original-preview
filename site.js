/* Portable AJA preview interactions. No third-party runtime or tracking. */
(() => {
  const nav = document.querySelector('.aja-nav');
  const menuButton = document.querySelector('.aja-menu-toggle');
  if (nav && menuButton) {
    const menu = document.createElement('nav');
    menu.className = 'aja-mobile-menu'; menu.id = 'aja-mobile-menu'; menu.hidden = true;
    menu.setAttribute('aria-label', 'Mobile navigation');
    const links = document.querySelectorAll('.aja-desktop-nav a');
    links.forEach(link => menu.appendChild(link.cloneNode(true)));
    nav.after(menu);
    const setMenu = open => { menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open)); menuButton.textContent = open ? 'Close −' : 'Menu +'; };
    menuButton.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); menuButton.focus(); } });
  }
  const section = document.querySelector('.aja-athlete-section');
  if (!section) return;
  const panels = [...section.querySelectorAll('.aja-athlete-panel')];
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const strip = section.querySelector('.aja-athlete-tabs');
  const previous = section.querySelector('[aria-label="Previous athlete"]');
  const next = section.querySelector('[aria-label="Next athlete"]');
  const position = section.querySelector('.aja-athlete-position');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 0;
  function select(index, focus = false) {
    active = Math.max(0, Math.min(panels.length - 1, index));
    panels.forEach((panel, i) => panel.hidden = i !== active);
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === active)); tab.tabIndex = i === active ? 0 : -1; });
    previous.disabled = active === 0; next.disabled = active === panels.length - 1;
    position.textContent = `${active + 1} of ${panels.length}`;
    if (focus) tabs[active].focus({ preventScroll: true });
    const a = tabs[active].getBoundingClientRect(), b = strip.getBoundingClientRect();
    const delta = a.left < b.left ? a.left - b.left : a.right > b.right ? a.right - b.right : 0;
    if (delta) strip.scrollBy({ left: delta, behavior: reduced() ? 'auto' : 'smooth' });
  }
  previous.addEventListener('click', () => select(active - 1));
  next.addEventListener('click', () => select(active + 1));
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      const index = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? panels.length - 1 : null;
      if (index === null) return; e.preventDefault(); select(index, true);
    });
  });
  section.querySelectorAll('[data-athlete-swipe]').forEach(photo => {
    let start = null;
    photo.addEventListener('pointerdown', e => {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId }; photo.setPointerCapture(e.pointerId);
    });
    photo.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) select(active + (dx < 0 ? 1 : -1));
    });
    photo.addEventListener('pointercancel', () => start = null);
  });
  let total = 0, last = 0;
  section.querySelector('.aja-athlete-showcase').addEventListener('wheel', e => {
    const dx = e.shiftKey && Math.abs(e.deltaX) < 1 ? e.deltaY : e.deltaX;
    if ((!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) || !dx) return;
    e.preventDefault(); if (performance.now() - last < 450) return;
    total += dx; if (Math.abs(total) < 55) return;
    select(active + (total > 0 ? 1 : -1)); total = 0; last = performance.now();
  }, { passive: false });
  select(0);
})();
