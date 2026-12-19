/* ============================================================
   The Menu (a drawer that holds every page), shared by every page.
   Also puts the current name into the header and footer, so a
   renamed portfolio shows the new name everywhere.
   ============================================================ */
/* Edit portfolio shows only on the owner's devices: open the site once with #owner
   at the end of the address. Visitors never see it. (Publishing still needs the
   owner's GitHub token, so this only keeps the menu tidy for visitors.) */
{
  const OWNER = 'portfolio-owner-v1';
  let owner = false;
  try {
    if (location.hash === '#owner') localStorage.setItem(OWNER, '1');
    owner = localStorage.getItem(OWNER) === '1';
  } catch {}
  if (owner) document.documentElement.dataset.owner = 'on';
}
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

/* ============================================================
   Testing site: the same code as the live site. On the testing
   address only, show a strip at the top and ask search engines
   not to list the page. The live site never shows it.
   ============================================================ */
{
  const testing = /^\/testing-?portfolio(\/|$)/i.test(location.pathname) || /(^|\.)testingportfolio\.com$/i.test(location.hostname);
  if (testing) {
    document.documentElement.dataset.site = 'testing';
    const robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    // Keep "[Testing]" in the tab title, also when a page changes its title later
    const mark = () => { if (!document.title.startsWith('[Testing]')) document.title = '[Testing] ' + document.title; };
    mark();
    const t = document.querySelector('title');
    if (t) new MutationObserver(mark).observe(t, { childList: true, characterData: true, subtree: true });
    const bar = document.createElement('div');
    bar.id = 'testing-site-bar'; bar.dataset.testid = 'testing-site-bar'; bar.setAttribute('role', 'note');
    bar.textContent = 'Testing site: changes here are not live yet.';
    bar.style.cssText = 'background:#ffd166;color:#0b0d0f;font:600 14px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:8px 16px';
    document.body.prepend(bar);
  }
}
