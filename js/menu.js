/* ============================================================
   The Menu (a drawer that holds every page), shared by every page.
   Also puts the current name into the header and footer, so a
   renamed portfolio shows the new name everywhere.
   ============================================================ */
{
  const btn = document.getElementById('nav-menu-toggle-btn');
  const drawer = document.getElementById('site-menu-dialog');
  if (btn && drawer) {
    const setOpen = open => btn.setAttribute('aria-expanded', String(open));
    btn.addEventListener('click', () => {
      if (drawer.open) return;
      if (typeof drawer.showModal === 'function') drawer.showModal(); else drawer.setAttribute('open', '');
      setOpen(true);
      (drawer.querySelector('a[aria-current]') || drawer.querySelector('a'))?.focus({ preventScroll: true });
    });
    document.getElementById('site-menu-close-btn')?.addEventListener('click', () => drawer.close());
    drawer.addEventListener('close', () => setOpen(false));
    // A tap outside the drawer, or on any link in it, closes it
    drawer.addEventListener('click', e => {
      if (e.target === drawer || e.target.closest('a')) drawer.close();
    });
  }

  // The name: this browser's unpublished edits first, then the published profile
  let name = '';
  try { name = JSON.parse(localStorage.getItem('portfolio-draft-v1') || 'null')?.name || ''; } catch { /* no storage */ }
  name = name || window.PROFILE?.name || '';
  if (name) {
    const logo = document.getElementById('nav-logo-text');
    const foot = document.getElementById('footer-name-text');
    if (logo) logo.textContent = name;
    if (foot) foot.textContent = name;
  }
}
