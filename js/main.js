/* ============================================================
   Automation tester portfolio — behaviour
   Every element is looked up by id or data-testid, the same
   locators an automated test would use.
   ============================================================ */
{
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Footer year ---------- */
  byId('footer-year-text').textContent = String(new Date().getFullYear());

  /* ---------- Mobile menu ---------- */
  const menuBtn = byId('nav-menu-toggle-btn');
  const menu = byId('nav-menu-list');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.dataset.state = open ? 'open' : 'closed';
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.dataset.state === 'open') { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Active nav link while scrolling (aria-current) ---------- */
  const navLinks = all('#nav-menu-list a[data-section]');
  const markActive = id => navLinks.forEach(a => {
    if (a.dataset.section === id) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  const sectionSpy = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) markActive(en.target.id); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  all('main > section[id]').forEach(s => sectionSpy.observe(s));

  /* ---------- Back to top ---------- */
  const topBtn = byId('back-to-top-btn');
  const onScroll = () => { topBtn.dataset.state = window.scrollY > 600 ? 'visible' : 'hidden'; };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    byId('nav-logo-link').focus({ preventScroll: true });
  });

  /* ---------- Project filters ---------- */
  const filterBtns = all('[data-testid="projects-filter-btn"]');
  const cards = all('[data-testid="project-card"]');
  const countText = byId('projects-count-text');
  const applyFilter = filter => {
    let shown = 0;
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.hidden = !match;
      if (match) shown++;
    });
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    byId('projects-grid').dataset.filter = filter;
    countText.textContent = `Showing ${shown} of ${cards.length} project${cards.length === 1 ? '' : 's'}`;
  };
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  /* ---------- Project details dialog ---------- */
  const dialog = byId('project-dialog');
  const dlgTitle = byId('project-dialog-title');
  const dlgBody = byId('project-dialog-body');
  let opener = null;
  const openProject = (key, btn) => {
    const tpl = byId(`details-${key}`);
    const title = byId(`project-${key}-title`);
    if (!tpl || !title) return;
    dlgTitle.textContent = title.textContent;
    dlgBody.replaceChildren(tpl.content.cloneNode(true));
    dialog.dataset.project = key;
    opener = btn;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  };
  const closeProject = () => {
    if (dialog.open) dialog.close();
  };
  all('[data-testid="project-details-btn"]').forEach(btn =>
    btn.addEventListener('click', () => openProject(btn.dataset.project, btn)));
  byId('project-dialog-close-btn').addEventListener('click', closeProject);
  dialog.addEventListener('click', e => { if (e.target === dialog) closeProject(); });
  dialog.addEventListener('close', () => { dialog.dataset.project = ''; opener?.focus(); });

  /* ---------- Code sample tabs ---------- */
  const tabs = all('#snippet-tablist [role="tab"]');
  const snippetCopy = byId('snippet-copy-btn');
  const selectTab = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      byId(t.getAttribute('aria-controls')).hidden = !on;
    });
    snippetCopy.dataset.copy = byId(tab.getAttribute('aria-controls')).querySelector('pre').id;
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- Copy buttons ---------- */
  const flash = (btn, label, state) => {
    btn.textContent = label;
    btn.dataset.state = state;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = 'Copy'; btn.dataset.state = 'idle'; }, 1800);
  };
  const selectText = el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  all('button[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const src = byId(btn.dataset.copy);
    if (!src) return;
    try {
      await navigator.clipboard.writeText(src.innerText);
      flash(btn, 'Copied', 'copied');
    } catch {
      selectText(src);
      flash(btn, 'Press Ctrl+C', 'selected');
    }
  }));

  /* ---------- Links: each card opens a pop-up with "Open link" and "Copy link" ---------- */
  // Links for every visitor come from js/links.js; "Add link" keeps extra links in this browser.
  const LINKS_KEY = 'portfolio-links-v1';
  const linksList = byId('links-list');
  const linksEmpty = byId('links-empty-text');
  const linksNote = byId('links-note-text');
  const addLinkBtn = byId('links-add-btn');
  const linkDialog = byId('link-dialog');
  const linkTitle = byId('link-dialog-title');
  const linkUrlText = byId('link-dialog-url');
  const openLinkA = byId('link-dialog-open-link');
  const copyLinkBtn = byId('link-dialog-copy-btn');
  const linkStatus = byId('link-dialog-status');
  const removeLinkBtn = byId('link-dialog-remove-btn');
  const addDialog = byId('add-link-dialog');
  const addForm = byId('add-link-form');
  const linkName = byId('add-link-name-input');
  const linkUrl = byId('add-link-url-input');
  const linkNameErr = byId('add-link-name-error');
  const linkUrlErr = byId('add-link-url-error');

  const isWebUrl = u => { try { return /^https?:$/.test(new URL(u).protocol); } catch { return false; } };
  const published = (Array.isArray(window.SITE_LINKS) ? window.SITE_LINKS : [])
    .filter(l => l && typeof l.name === 'string' && l.name.trim() && isWebUrl(l.url));
  const readSaved = () => {
    try {
      const v = JSON.parse(localStorage.getItem(LINKS_KEY) || '[]');
      return Array.isArray(v) ? v.filter(l => l && typeof l.name === 'string' && isWebUrl(l.url)) : [];
    } catch { return []; }
  };
  const writeSaved = list => { try { localStorage.setItem(LINKS_KEY, JSON.stringify(list)); return true; } catch { return false; } };
  let savedLinks = readSaved();

  // Colours for well-known sites (a coloured initial, not the site's logo); any other site gets red
  const SITES = [
    [/(^|\.)linkedin\.com$/, 'linkedin', '#0a66c2'], [/(^|\.)github\.com$/, 'github', '#24292f'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube', '#e62117'], [/(^|\.)(facebook\.com|fb\.com)$/, 'facebook', '#1877f2'],
    [/(^|\.)instagram\.com$/, 'instagram', '#c13584'], [/(^|\.)(x\.com|twitter\.com)$/, 'x', '#3a3f45'],
    [/(^|\.)medium\.com$/, 'medium', '#3a3f45'], [/(^|\.)stackoverflow\.com$/, 'stackoverflow', '#f48024'],
  ];
  const siteOf = url => {
    let host = '';
    try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { /* not a URL */ }
    const m = SITES.find(([re]) => re.test(host));
    return { host, key: m ? m[1] : 'web', color: m ? m[2] : '#e8251a' };
  };
  const slugOf = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'link';
  const allLinks = () => [...published.map(l => ({ name: l.name.trim(), url: l.url, source: 'site' })),
                          ...savedLinks.map(l => ({ name: l.name, url: l.url, source: 'browser' }))];

  const renderLinks = focusKey => {
    const used = new Set();
    const items = allLinks().map(l => {
      let key = slugOf(l.name);
      for (let n = 2; used.has(key); n++) key = `${slugOf(l.name)}-${n}`;
      used.add(key);
      const site = siteOf(l.url);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'linkcard';
      btn.id = `link-${key}-btn`;
      btn.dataset.testid = 'link-card';
      btn.dataset.link = key;
      btn.dataset.site = site.key;
      btn.dataset.source = l.source;
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.style.setProperty('--brand', site.color);
      const badge = document.createElement('span');
      badge.className = 'linkbadge';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = ([...l.name][0] || '?').toUpperCase();
      const text = document.createElement('span');
      text.className = 'linktext';
      const name = document.createElement('b');
      name.textContent = l.name;
      const host = document.createElement('span');
      host.textContent = site.host || l.url;
      text.append(name, host);
      if (l.source === 'browser') {
        const mine = document.createElement('small');
        mine.className = 'linkmine';
        mine.textContent = 'Added in this browser';
        text.append(mine);
      }
      btn.append(badge, text);
      btn.addEventListener('click', () => showLink(l, btn));
      li.append(btn);
      return li;
    });
    linksList.replaceChildren(...items);
    linksList.dataset.count = String(items.length);
    linksEmpty.hidden = items.length > 0;
    if (focusKey) byId(`link-${focusKey}-btn`)?.focus();
  };

  /* The pop-up for one link */
  let currentLink = null;
  let linkOpener = null;
  const showLink = (l, btn) => {
    currentLink = l;
    linkOpener = btn;
    linkDialog.dataset.link = btn.dataset.link;
    linkTitle.textContent = l.name;
    linkUrlText.textContent = l.url;
    openLinkA.href = l.url;
    copyLinkBtn.dataset.state = 'idle';
    copyLinkBtn.querySelector('span').textContent = 'Copy link';
    linkStatus.textContent = '';
    removeLinkBtn.hidden = l.source !== 'browser';
    if (typeof linkDialog.showModal === 'function') linkDialog.showModal();
    else linkDialog.setAttribute('open', '');
  };
  openLinkA.addEventListener('click', () => setTimeout(() => linkDialog.close(), 0));
  copyLinkBtn.addEventListener('click', async () => {
    if (!currentLink) return;
    const label = copyLinkBtn.querySelector('span');
    try {
      await navigator.clipboard.writeText(currentLink.url);
      copyLinkBtn.dataset.state = 'copied';
      label.textContent = 'Copied';
      linkStatus.textContent = 'Link copied. You can paste it anywhere.';
    } catch {
      // Clipboard blocked: select the address so the visitor can copy it by hand
      const range = document.createRange();
      range.selectNodeContents(linkUrlText);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copyLinkBtn.dataset.state = 'selected';
      label.textContent = 'Press Ctrl+C';
      linkStatus.textContent = 'Copying was blocked. The link is selected: press Ctrl+C, or long-press it on a phone.';
    }
  });
  removeLinkBtn.addEventListener('click', () => {
    if (!currentLink || currentLink.source !== 'browser') return;
    savedLinks = savedLinks.filter(x => !(x.name === currentLink.name && x.url === currentLink.url));
    writeSaved(savedLinks);
    linkOpener = addLinkBtn;
    linkDialog.close();
    renderLinks();
  });
  byId('link-dialog-close-btn').addEventListener('click', () => linkDialog.close());
  linkDialog.addEventListener('click', e => { if (e.target === linkDialog) linkDialog.close(); });
  linkDialog.addEventListener('close', () => {
    linkDialog.dataset.link = '';
    (linkOpener?.isConnected ? linkOpener : addLinkBtn).focus();
  });

  /* The "Add link" pop-up: name and URL */
  const LINK_EXAMPLE = 'Enter a valid URL, like https://www.linkedin.com/in/your-name';
  const checkLinkName = () => {
    const v = linkName.value.trim();
    if (!v) return 'Enter a name for the link, like LinkedIn.';
    if (v.length > 40) return 'Keep the name to 40 characters or fewer.';
    return true;
  };
  // Returns { url } or { error }. Adds https:// when the scheme is left out.
  const cleanLinkUrl = () => {
    let v = linkUrl.value.trim();
    if (!v) return { error: 'Enter the URL of the link.' };
    if (/\s/.test(v)) return { error: 'A URL can’t contain spaces.' };
    if (!/^[a-z][a-z0-9+-]*:/i.test(v)) v = `https://${v}`;
    let u;
    try { u = new URL(v); } catch { return { error: LINK_EXAMPLE }; }
    if (!/^https?:$/.test(u.protocol)) return { error: 'Only web links starting with https:// or http:// can be added.' };
    if (!u.hostname.includes('.') || u.hostname.endsWith('.')) return { error: LINK_EXAMPLE };
    if (allLinks().some(l => l.url.replace(/\/$/, '') === u.href.replace(/\/$/, ''))) return { error: 'This link is already in your list.' };
    return { url: u.href };
  };
  const markLinkField = (el, err, msg) => {
    el.setAttribute('aria-invalid', String(!!msg));
    err.textContent = msg || '';
  };
  const openAddLink = () => {
    addForm.reset();
    markLinkField(linkName, linkNameErr, '');
    markLinkField(linkUrl, linkUrlErr, '');
    if (typeof addDialog.showModal === 'function') addDialog.showModal();
    else addDialog.setAttribute('open', '');
    linkName.focus();
  };
  addLinkBtn.addEventListener('click', openAddLink);
  [byId('add-link-close-btn'), byId('add-link-cancel-btn')].forEach(b => b.addEventListener('click', () => addDialog.close()));
  addDialog.addEventListener('click', e => { if (e.target === addDialog) addDialog.close(); });
  addDialog.addEventListener('close', () => { if (!addDialog.dataset.added) addLinkBtn.focus(); delete addDialog.dataset.added; });
  linkName.addEventListener('input', () => {
    if (linkName.getAttribute('aria-invalid') === 'true') { const r = checkLinkName(); markLinkField(linkName, linkNameErr, r === true ? '' : r); }
  });
  linkUrl.addEventListener('input', () => {
    if (linkUrl.getAttribute('aria-invalid') === 'true') markLinkField(linkUrl, linkUrlErr, cleanLinkUrl().error);
  });
  addForm.addEventListener('submit', e => {
    e.preventDefault();
    const nameOk = checkLinkName();
    const url = cleanLinkUrl();
    markLinkField(linkName, linkNameErr, nameOk === true ? '' : nameOk);
    markLinkField(linkUrl, linkUrlErr, url.error);
    if (nameOk !== true) { linkName.focus(); return; }
    if (url.error) { linkUrl.focus(); return; }
    const entry = { name: linkName.value.trim(), url: url.url };
    savedLinks.push(entry);
    const stored = writeSaved(savedLinks);
    linksNote.textContent = stored
      ? 'Links added with “Add link” are kept in this browser.'
      : 'This browser doesn’t allow saving, so links you add disappear when you leave the page.';
    addDialog.dataset.added = 'true';
    addDialog.close();
    renderLinks();
    const cards = [...linksList.querySelectorAll('[data-testid="link-card"]')];
    cards[cards.length - 1]?.focus();
  });

  renderLinks();

  /* ---------- Contact form ---------- */
  const form = byId('contact-form');
  const status = byId('contact-status');
  const message = byId('contact-message-textarea');
  const counter = byId('contact-message-count-text');
  // A message can say anything, but it cannot start with spaces (so it cannot be only spaces)
  message.addEventListener('input', () => {
    const v = message.value, lead = v.length - v.trimStart().length;
    if (!lead) return;
    const pos = Math.max(0, (message.selectionStart ?? v.length) - lead);
    message.value = v.slice(lead);
    message.setSelectionRange(pos, pos);
  });
  const replyRadios = all('input[name="reply"]');
  const emailPanel = byId('contact-email-panel');
  const callPanel = byId('contact-call-panel');
  const dateInput = byId('contact-call-date-input');
  const phoneInput = byId('contact-phone-input');
  const timeSelects = all('#contact-call-time-group select');
  const replyMode = () => (replyRadios.find(r => r.checked) || {}).value || '';
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time';
  byId('contact-timezone-text').textContent = `Times are in your time zone (${timeZone}).`;

  /* Dates: always local, never UTC */
  const MAX_DAYS = 90;
  const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseLocal = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const maxDate = () => { const d = startOfToday(); d.setDate(d.getDate() + MAX_DAYS); return d; };

  /* ---------- Date wheel picker: Day / Month / Year ---------- */
  // dateInput is a hidden field holding yyyy-mm-dd; the button shows dd-mm-yyyy.
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WHEEL_H = 44;                                     // row height, same as --wh in the CSS
  const WHEEL_PARTS = ['day', 'month', 'year'];
  const dateCombo = byId('contact-call-date-combobox');
  const dateBtn = byId('contact-call-date-btn');
  const dateText = byId('contact-call-date-text');
  const datePop = byId('contact-date-popup');
  const dateSelectBtn = byId('contact-date-select-btn');
  const wheels = Object.fromEntries(WHEEL_PARTS.map(p => [p, byId(`contact-date-${p}-wheel`)]));
  const glide = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const ymd = d => ({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() });
  const pad2 = n => String(n).padStart(2, '0');
  const pick = { day: 1, month: 1, year: 2000 };          // what the wheels show right now
  let range = null;                                       // first and last date that can be chosen

  const setRange = () => {
    const lo = startOfToday(), hi = maxDate();
    range = { lo: ymd(lo), hi: ymd(hi) };
    dateBtn.dataset.min = isoLocal(lo);
    dateBtn.dataset.max = isoLocal(hi);
  };
  // Every row a wheel shows, and the part of it (min to max) that makes a date from today to MAX_DAYS ahead.
  // Rows outside min to max are shown faded with aria-disabled="true" and cannot be chosen.
  const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const rowsFor = part => {
    const { lo, hi } = range;
    if (part === 'year') return { values: span(lo.year, hi.year), min: lo.year, max: hi.year };
    if (part === 'month') return { values: span(1, 12), min: pick.year === lo.year ? lo.month : 1, max: pick.year === hi.year ? hi.month : 12 };
    const last = new Date(pick.year, pick.month, 0).getDate();
    const atLo = pick.year === lo.year && pick.month === lo.month;
    const atHi = pick.year === hi.year && pick.month === hi.month;
    return { values: span(1, last), min: atLo ? lo.day : 1, max: atHi ? hi.day : last };
  };
  const clampTo = (v, a, b) => Math.min(Math.max(v, a), b);
  // Rows shrink and fade the further they are from the middle band
  const paintWheel = wheel => {
    const pos = wheel.scrollTop / WHEEL_H;
    [...wheel.children].forEach((li, i) => li.style.setProperty('--d', Math.min(Math.abs(i - pos), 3).toFixed(2)));
  };
  const markWheel = part => {
    const wheel = wheels[part];
    let active = '';
    [...wheel.children].forEach(li => {
      const on = Number(li.dataset.value) === pick[part];
      li.setAttribute('aria-selected', String(on));
      if (on) active = li.id;
    });
    wheel.setAttribute('aria-activedescendant', active);
  };
  const scrollWheel = (part, behavior = 'auto') => {
    const wheel = wheels[part];
    const i = wheel._values.indexOf(pick[part]);
    wheel._target = i;                                    // ignore in-between rows while it glides there
    wheel._targetUntil = Date.now() + 700;
    wheel.scrollTo({ top: i * WHEEL_H, behavior });
    if (behavior === 'auto') paintWheel(wheel);
  };
  const renderWheel = part => {
    const { values, min, max } = rowsFor(part);
    pick[part] = clampTo(pick[part], min, max);
    const wheel = wheels[part];
    Object.assign(wheel, { _values: values, _min: min, _max: max });
    wheel.innerHTML = values.map(v =>
      `<li role="option" id="contact-date-${part}-option-${v}" data-testid="contact-date-${part}-option" data-value="${v}" ` +
      `aria-selected="false" aria-disabled="${v < min || v > max}">${part === 'month' ? MONTHS[v - 1] : v}</li>`).join('');
    markWheel(part);
    scrollWheel(part);
  };
  // A new year or month changes which months and days exist
  const cascade = part => {
    if (part === 'year') renderWheel('month');
    if (part !== 'day') renderWheel('day');
  };
  const setPick = (part, value, behavior = glide()) => {
    const changed = pick[part] !== value;
    pick[part] = value;
    markWheel(part);
    scrollWheel(part, behavior);
    if (changed) cascade(part);
  };
  // After scrolling or dragging stops, the row in the middle band is the choice
  const settle = part => {
    const wheel = wheels[part];
    if (!wheel._values || wheel.classList.contains('dragging')) return;
    const i = Math.min(Math.max(Math.round(wheel.scrollTop / WHEEL_H), 0), wheel._values.length - 1);
    if (wheel._target != null) {
      if (i !== wheel._target && Date.now() < wheel._targetUntil) {
        clearTimeout(wheel._settleT);
        wheel._settleT = setTimeout(() => settle(part), wheel._targetUntil - Date.now() + 20);
        return;
      }
      wheel._target = null;
    }
    const value = wheel._values[i];
    const allowed = clampTo(value, wheel._min, wheel._max);
    if (allowed !== value) { setPick(part, allowed); return; }   // a faded row springs back to the nearest date allowed
    if (value !== pick[part]) { pick[part] = value; markWheel(part); cascade(part); }
    if (Math.abs(wheel.scrollTop - i * WHEEL_H) > 1) wheel.scrollTo({ top: i * WHEEL_H, behavior: glide() });
  };

  WHEEL_PARTS.forEach(part => {
    const wheel = wheels[part];
    let raf = 0, drag = null;
    wheel.addEventListener('scroll', () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintWheel(wheel); });
      clearTimeout(wheel._settleT);
      wheel._settleT = setTimeout(() => settle(part), 110);
    }, { passive: true });
    ['wheel', 'touchstart'].forEach(ev => wheel.addEventListener(ev, () => { wheel._target = null; }, { passive: true }));

    // Mouse drag; touch and trackpads scroll the wheel natively
    wheel.addEventListener('pointerdown', e => {
      wheel._target = null;
      wheel._dragged = false;
      if (e.pointerType === 'mouse' && e.button === 0) drag = { y: e.clientY, top: wheel.scrollTop, id: e.pointerId, moved: false };
    });
    wheel.addEventListener('pointermove', e => {
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.abs(dy) < 4) return;
        drag.moved = true;
        wheel.classList.add('dragging');
        try { wheel.setPointerCapture(drag.id); } catch { /* pointer already released */ }
      }
      wheel.scrollTop = drag.top - dy;
    });
    const endDrag = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      wheel.classList.remove('dragging');
      if (moved) { wheel._dragged = true; settle(part); }
    };
    wheel.addEventListener('pointerup', endDrag);
    wheel.addEventListener('pointercancel', endDrag);
    wheel.addEventListener('lostpointercapture', endDrag);

    // Clicking a row picks it
    wheel.addEventListener('click', e => {
      if (wheel._dragged) { wheel._dragged = false; return; }
      const li = e.target.closest('[role="option"]');
      if (li && li.getAttribute('aria-disabled') !== 'true') setPick(part, Number(li.dataset.value));
    });

    // Keyboard: arrows, Page Up/Down, Home/End move within the dates allowed; Enter selects
    wheel.addEventListener('keydown', e => {
      if (!wheel._values) return;
      const steps = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
      let next;
      if (e.key in steps) next = pick[part] + steps[e.key];
      else if (e.key === 'Home') next = wheel._min;
      else if (e.key === 'End') next = wheel._max;
      else if (e.key === 'Enter') { e.preventDefault(); chooseDate(); return; }
      else return;
      e.preventDefault();
      setPick(part, clampTo(next, wheel._min, wheel._max));
    });
  });

  const showDate = () => {
    const v = dateInput.value;
    dateBtn.dataset.value = v;
    dateText.textContent = v ? v.split('-').reverse().join('-') : 'dd-mm-yyyy';
  };
  const openDatePicker = () => {
    setRange();
    const lo = startOfToday();
    let start = dateInput.value ? parseLocal(dateInput.value) : lo;
    if (Number.isNaN(start.getTime()) || start < lo || start > maxDate()) start = lo;
    Object.assign(pick, ymd(start));
    datePop.hidden = false;                               // must be visible before the wheels can scroll
    dateCombo.dataset.state = 'open';
    dateBtn.setAttribute('aria-expanded', 'true');
    ['year', 'month', 'day'].forEach(renderWheel);
    wheels.day.focus({ preventScroll: true });
  };
  const closeDatePicker = (focusButton = false) => {
    if (datePop.hidden) return;
    datePop.hidden = true;
    dateCombo.dataset.state = 'closed';
    dateBtn.setAttribute('aria-expanded', 'false');
    if (focusButton) dateBtn.focus();
  };
  const chooseDate = () => {
    ['year', 'month', 'day'].forEach(p => { if (wheels[p]._target == null) { clearTimeout(wheels[p]._settleT); settle(p); } });
    dateInput.value = `${pick.year}-${pad2(pick.month)}-${pad2(pick.day)}`;
    showDate();
    closeDatePicker(true);
    ['input', 'change'].forEach(ev => dateInput.dispatchEvent(new Event(ev, { bubbles: true })));
  };

  dateBtn.addEventListener('click', () => (datePop.hidden ? openDatePicker() : closeDatePicker(true)));
  dateBtn.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && datePop.hidden) { e.preventDefault(); openDatePicker(); }
  });
  dateSelectBtn.addEventListener('click', chooseDate);
  datePop.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDatePicker(true); }
  });
  datePop.addEventListener('focusout', e => {
    if (e.relatedTarget && !dateCombo.contains(e.relatedTarget)) closeDatePicker(false);
  });
  document.addEventListener('pointerdown', e => { if (!dateCombo.contains(e.target)) closeDatePicker(false); });
  dateInput.addEventListener('change', showDate);         // also restores a saved draft
  setRange();

  /* ---------- Country picker with search ---------- */
  // code|name|dial code|extra search words
  const COUNTRIES = ('AF|Afghanistan|93;AL|Albania|355;DZ|Algeria|213;AD|Andorra|376;AO|Angola|244;AG|Antigua and Barbuda|1;' +
    'AR|Argentina|54;AM|Armenia|374;AU|Australia|61;AT|Austria|43;AZ|Azerbaijan|994;BS|Bahamas|1;BH|Bahrain|973;' +
    'BD|Bangladesh|880;BB|Barbados|1;BY|Belarus|375;BE|Belgium|32;BZ|Belize|501;BJ|Benin|229;BT|Bhutan|975;BO|Bolivia|591;' +
    'BA|Bosnia and Herzegovina|387;BW|Botswana|267;BR|Brazil|55|brasil;BN|Brunei|673;BG|Bulgaria|359;BF|Burkina Faso|226;' +
    'BI|Burundi|257;KH|Cambodia|855;CM|Cameroon|237;CA|Canada|1;CV|Cape Verde|238|cabo verde;CF|Central African Republic|236;' +
    'TD|Chad|235;CL|Chile|56;CN|China|86;CO|Colombia|57;KM|Comoros|269;CG|Congo|242;CD|Congo (DRC)|243|democratic republic;' +
    'CR|Costa Rica|506;CI|Côte d’Ivoire|225|ivory coast;HR|Croatia|385;CU|Cuba|53;CY|Cyprus|357;CZ|Czechia|420|czech republic;' +
    'DK|Denmark|45;DJ|Djibouti|253;DM|Dominica|1;DO|Dominican Republic|1;EC|Ecuador|593;EG|Egypt|20;SV|El Salvador|503;' +
    'GQ|Equatorial Guinea|240;ER|Eritrea|291;EE|Estonia|372;SZ|Eswatini|268|swaziland;ET|Ethiopia|251;FJ|Fiji|679;FI|Finland|358;' +
    'FR|France|33;GA|Gabon|241;GM|Gambia|220;GE|Georgia|995;DE|Germany|49|deutschland;GH|Ghana|233;GR|Greece|30;GD|Grenada|1;' +
    'GT|Guatemala|502;GN|Guinea|224;GW|Guinea-Bissau|245;GY|Guyana|592;HT|Haiti|509;HN|Honduras|504;HK|Hong Kong|852;' +
    'HU|Hungary|36;IS|Iceland|354;IN|India|91|bharat;ID|Indonesia|62;IR|Iran|98;IQ|Iraq|964;IE|Ireland|353;IL|Israel|972;' +
    'IT|Italy|39;JM|Jamaica|1;JP|Japan|81;JO|Jordan|962;KZ|Kazakhstan|7;KE|Kenya|254;KI|Kiribati|686;KW|Kuwait|965;' +
    'KG|Kyrgyzstan|996;LA|Laos|856;LV|Latvia|371;LB|Lebanon|961;LS|Lesotho|266;LR|Liberia|231;LY|Libya|218;LI|Liechtenstein|423;' +
    'LT|Lithuania|370;LU|Luxembourg|352;MO|Macao|853|macau;MG|Madagascar|261;MW|Malawi|265;MY|Malaysia|60;MV|Maldives|960;' +
    'ML|Mali|223;MT|Malta|356;MH|Marshall Islands|692;MR|Mauritania|222;MU|Mauritius|230;MX|Mexico|52;FM|Micronesia|691;' +
    'MD|Moldova|373;MC|Monaco|377;MN|Mongolia|976;ME|Montenegro|382;MA|Morocco|212;MZ|Mozambique|258;MM|Myanmar|95|burma;' +
    'NA|Namibia|264;NR|Nauru|674;NP|Nepal|977;NL|Netherlands|31|holland;NZ|New Zealand|64;NI|Nicaragua|505;NE|Niger|227;' +
    'NG|Nigeria|234;KP|North Korea|850;MK|North Macedonia|389|macedonia;NO|Norway|47;OM|Oman|968;PK|Pakistan|92;PW|Palau|680;' +
    'PS|Palestine|970;PA|Panama|507;PG|Papua New Guinea|675;PY|Paraguay|595;PE|Peru|51;PH|Philippines|63;PL|Poland|48;' +
    'PT|Portugal|351;PR|Puerto Rico|1;QA|Qatar|974;RO|Romania|40;RU|Russia|7;RW|Rwanda|250;KN|Saint Kitts and Nevis|1;' +
    'LC|Saint Lucia|1;VC|Saint Vincent and the Grenadines|1;WS|Samoa|685;SM|San Marino|378;ST|São Tomé and Príncipe|239;' +
    'SA|Saudi Arabia|966|ksa;SN|Senegal|221;RS|Serbia|381;SC|Seychelles|248;SL|Sierra Leone|232;SG|Singapore|65;SK|Slovakia|421;' +
    'SI|Slovenia|386;SB|Solomon Islands|677;SO|Somalia|252;ZA|South Africa|27;KR|South Korea|82|korea;SS|South Sudan|211;' +
    'ES|Spain|34|espana;LK|Sri Lanka|94;SD|Sudan|249;SR|Suriname|597;SE|Sweden|46;CH|Switzerland|41;SY|Syria|963;TW|Taiwan|886;' +
    'TJ|Tajikistan|992;TZ|Tanzania|255;TH|Thailand|66;TL|Timor-Leste|670|east timor;TG|Togo|228;TO|Tonga|676;' +
    'TT|Trinidad and Tobago|1;TN|Tunisia|216;TR|Türkiye|90|turkey;TM|Turkmenistan|993;TV|Tuvalu|688;UG|Uganda|256;' +
    'UA|Ukraine|380;AE|United Arab Emirates|971|uae emirates dubai;GB|United Kingdom|44|uk britain england great britain;' +
    'US|United States|1|usa america;UY|Uruguay|598;UZ|Uzbekistan|998;VU|Vanuatu|678;VA|Vatican City|39;VE|Venezuela|58;' +
    'VN|Vietnam|84;YE|Yemen|967;ZM|Zambia|260;ZW|Zimbabwe|263')
    .split(';').map(row => { const [code, name, dial, words = ''] = row.split('|'); return { code, name, dial: `+${dial}`, words }; });

  // Mobile number length by country, without the country code or a leading 0: "code digits" or "code min-max".
  // Countries sharing +1 take 10 digits; any other country takes 6 to 14.
  const PHONE_LENGTHS = ('IN 10;US 10;CA 10;GB 10;AU 9;SG 8;AE 9;SA 9;DE 10-11;PK 10;BD 10;LK 9;NP 10;CN 11;' +
    'JP 10;FR 9;ES 9;IT 9-10;NL 9;IE 9;BR 11;MX 10;ZA 9;NG 10;KE 9;MY 9-10;PH 10;ID 9-12;QA 8;KW 8;OM 8;' +
    'BH 8;HK 8;NZ 8-10;RU 10;KZ 10;TR 10;EG 10;KR 9-10;TH 9;VN 9')
    .split(';').reduce((map, row) => {
      const [code, len] = row.split(' ');
      const [min, max = min] = len.split('-').map(Number);
      map[code] = { min, max };
      return map;
    }, {});
  const phoneRule = c => (c && (PHONE_LENGTHS[c.code] || (c.dial === '+1' && { min: 10, max: 10 }))) || { min: 6, max: 14 };

  const fold = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const combo = byId('contact-country-combobox');
  const countryBtn = byId('contact-country-btn');
  const countryText = byId('contact-country-selected-text');
  const popup = byId('contact-country-popup');
  const search = byId('contact-country-search-input');
  const listbox = byId('contact-country-listbox');
  const emptyText = byId('contact-country-empty-text');
  const countryValue = byId('contact-country-value');
  const dialText = byId('contact-dial-code-text');

  listbox.innerHTML = COUNTRIES.map(c =>
    `<li role="option" id="contact-country-option-${c.code.toLowerCase()}" data-testid="contact-country-option" ` +
    `data-code="${c.code}" data-dial="${c.dial}" data-name="${esc(c.name)}" aria-selected="false">` +
    `<span>${esc(c.name)}</span><span class="dialcode">${c.dial}</span></li>`).join('');
  const options = all('[role="option"]', listbox);
  const findCountry = code => COUNTRIES.find(c => c.code === code);

  /* ---------- Mobile number: digits only, length set by the country ---------- */
  const phoneLimit = () => phoneRule(findCountry(countryValue.value));
  // Keeps digits 0-9 only and cuts the number to the country's length.
  // A pasted "+91 98765 43210" or "098765 43210" loses the country code or leading 0 first.
  const cleanPhone = text => {
    const { max } = phoneLimit();
    const dial = (findCountry(countryValue.value)?.dial || '').slice(1);
    let digits = text.replace(/\D/g, '');
    if (digits.length > max && dial && digits.startsWith(dial)) digits = digits.slice(dial.length);
    if (digits.length > max && digits.startsWith('0')) digits = digits.slice(1);
    return digits.slice(0, max);
  };
  const applyPhoneLimit = () => {
    const { min, max } = phoneLimit();
    phoneInput.maxLength = max;
    phoneInput.dataset.minDigits = String(min);
    phoneInput.dataset.maxDigits = String(max);
    phoneInput.placeholder = countryValue.value === 'IN' ? '9876543210' : min === max ? `${max} digits` : `${min} to ${max} digits`;
    const clean = cleanPhone(phoneInput.value);
    if (clean !== phoneInput.value) phoneInput.value = clean;
  };
  const sanitizePhone = () => {
    const raw = phoneInput.value;
    const clean = cleanPhone(raw);
    if (clean === raw) return;
    const caret = raw.slice(0, phoneInput.selectionStart ?? raw.length).replace(/\D/g, '').length;
    phoneInput.value = clean;
    const pos = Math.min(caret, clean.length);
    try { phoneInput.setSelectionRange(pos, pos); } catch { /* field not focused */ }
  };
  // Letters, symbols, spaces, "." and "-" are refused as they are typed
  phoneInput.addEventListener('beforeinput', e => {
    if (e.inputType === 'insertText' && e.data && /\D/.test(e.data)) e.preventDefault();
  });
  // Anything that still gets in (autofill, drag and drop, IME) is cleaned straight away
  phoneInput.addEventListener('input', e => { if (!e.isComposing) sanitizePhone(); });
  phoneInput.addEventListener('compositionend', sanitizePhone);
  // Paste is cleaned before it lands, so the length limit does not cut it short
  phoneInput.addEventListener('paste', e => {
    const text = e.clipboardData?.getData('text');
    if (text == null) return;
    e.preventDefault();
    const v = phoneInput.value;
    const s = phoneInput.selectionStart ?? v.length, end = phoneInput.selectionEnd ?? v.length;
    const before = v.slice(0, s).replace(/\D/g, ''), after = v.slice(end).replace(/\D/g, '');
    const room = Math.max(0, phoneLimit().max - before.length - after.length);
    const pasted = before || after ? text.replace(/\D/g, '').slice(0, room) : cleanPhone(text);
    phoneInput.value = before + pasted + after;
    const pos = before.length + pasted.length;
    phoneInput.setSelectionRange(pos, pos);
    phoneInput.dispatchEvent(new Event('input', { bubbles: true }));
  });

  let activeOption = null;
  const setActive = opt => {
    if (activeOption) activeOption.removeAttribute('data-active');
    activeOption = opt || null;
    if (opt) {
      opt.dataset.active = 'true';
      search.setAttribute('aria-activedescendant', opt.id);
      opt.scrollIntoView({ block: 'nearest' });
    } else {
      search.setAttribute('aria-activedescendant', '');
    }
  };
  const visibleOptions = () => options.filter(o => !o.hidden);

  const filterCountries = () => {
    const raw = search.value.trim();
    const q = fold(raw).replace(/^\+/, '');
    options.forEach((o, i) => {
      const c = COUNTRIES[i];
      o.hidden = q !== '' && !(
        fold(c.name).includes(q) || fold(c.words).includes(q) ||
        c.code.toLowerCase() === q || c.dial.slice(1).startsWith(q));
    });
    const shown = visibleOptions();
    listbox.dataset.count = String(shown.length);
    emptyText.hidden = shown.length > 0;
    emptyText.textContent = shown.length ? '' : `No country matches “${raw}”.`;
    setActive(shown[0]);
  };

  const openCountries = () => {
    popup.hidden = false;
    combo.dataset.state = 'open';
    countryBtn.setAttribute('aria-expanded', 'true');
    search.value = '';
    filterCountries();
    const selected = options.find(o => o.getAttribute('aria-selected') === 'true');
    if (selected) setActive(selected);
    search.focus();
  };
  const closeCountries = (focusButton = false) => {
    if (popup.hidden) return;
    popup.hidden = true;
    combo.dataset.state = 'closed';
    countryBtn.setAttribute('aria-expanded', 'false');
    if (focusButton) countryBtn.focus();
  };

  const selectCountry = (code, moveFocus = true) => {
    const c = findCountry(code);
    options.forEach(o => o.setAttribute('aria-selected', String(!!c && o.dataset.code === c.code)));
    countryValue.value = c ? c.code : '';
    countryBtn.dataset.value = c ? c.code : '';
    countryText.textContent = c ? c.name : 'Select';
    dialText.textContent = c ? c.dial : '+';
    applyPhoneLimit();
    updateSend();
    closeCountries(false);
    if (!c) return;
    if (submitted) check('country');
    if (phoneInput.value) check('phone');
    if (moveFocus) phoneInput.focus();
  };

  countryBtn.addEventListener('click', () => (popup.hidden ? openCountries() : closeCountries(true)));
  countryBtn.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && popup.hidden) { e.preventDefault(); openCountries(); }
  });
  search.addEventListener('input', filterCountries);
  search.addEventListener('keydown', e => {
    const shown = visibleOptions();
    const i = shown.indexOf(activeOption);
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(shown[Math.min(i + 1, shown.length - 1)]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(shown[Math.max(i - 1, 0)]); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(shown[0]); }
    else if (e.key === 'End') { e.preventDefault(); setActive(shown[shown.length - 1]); }
    else if (e.key === 'Enter') { e.preventDefault(); if (activeOption) selectCountry(activeOption.dataset.code); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCountries(true); }
    else if (e.key === 'Tab') closeCountries(false);
  });
  listbox.addEventListener('mousedown', e => e.preventDefault());   // keep focus in the search box
  listbox.addEventListener('click', e => {
    const opt = e.target.closest('[role="option"]');
    if (opt) selectCountry(opt.dataset.code);
  });
  listbox.addEventListener('mousemove', e => {
    const opt = e.target.closest('[role="option"]');
    if (opt && opt !== activeOption) setActive(opt);
  });
  document.addEventListener('pointerdown', e => { if (!combo.contains(e.target)) closeCountries(false); });
  // Restores the country when the page reloads with a saved draft
  countryValue.addEventListener('change', () => selectCountry(countryValue.value, false));

  /* ---------- Time helpers ---------- */
  const timePart = (part, unit) => byId(`contact-time-${part}-${unit}-select`).value;
  const minutesOf = part => {
    const h = timePart(part, 'hour'), m = timePart(part, 'minute'), p = timePart(part, 'period');
    if (!h || !m || !p) return null;
    return (Number(h) % 12 + (p === 'PM' ? 12 : 0)) * 60 + Number(m);
  };
  const timeLabel = part => `${timePart(part, 'hour')}:${timePart(part, 'minute')} ${timePart(part, 'period')}`;

  /* ---------- Time options: only offer times that can still work ---------- */
  const MIN_GAP = 15;
  const UNITS = ['hour', 'minute', 'period'];
  // Every 5-minute slot of the day, split into the same parts as the dropdowns
  const SLOTS = [];
  ['AM', 'PM'].forEach(period => {
    for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += 5) {
      SLOTS.push({ hour: String(h), minute: String(m).padStart(2, '0'), period, at: (h % 12 + (period === 'PM' ? 12 : 0)) * 60 + m });
    }
  });
  const LAST_SLOT = Math.max(...SLOTS.map(s => s.at));   // 11:55 PM
  // Slots that fit what is already picked in one row, trying one value in place of the current pick
  const slotsFor = (part, unit, value) => SLOTS.filter(s => UNITS.every(u => {
    const v = u === unit ? value : timePart(part, u);
    return !v || s[u] === v;
  }));
  const refreshTimeOptions = () => {
    const now = new Date();
    const after = dateInput.value === isoLocal(now) ? now.getHours() * 60 + now.getMinutes() : -1;
    // A start must be later than now (for today) and leave 15 minutes before midnight
    const startOK = s => s.at > after && s.at + MIN_GAP <= LAST_SLOT;
    const starts = slotsFor('from').filter(startOK);
    const firstStart = starts.length ? Math.min(...starts.map(s => s.at)) : Infinity;
    UNITS.forEach(unit => {
      [...byId(`contact-time-from-${unit}-select`).options].forEach(o => {
        if (o.value) o.disabled = !slotsFor('from', unit, o.value).some(startOK);
      });
      // An end must be at least 15 minutes after the earliest start still possible
      [...byId(`contact-time-to-${unit}-select`).options].forEach(o => {
        if (o.value) o.disabled = !slotsFor('to', unit, o.value).some(s => s.at >= firstStart + MIN_GAP);
      });
    });
  };
  dateInput.addEventListener('change', refreshTimeOptions);
  timeSelects.forEach(s => ['change', 'focus', 'pointerdown'].forEach(ev => s.addEventListener(ev, refreshTimeOptions)));
  setInterval(refreshTimeOptions, 30000);   // the clock moves on while the page is open

  /* ---------- Fields and rules ---------- */
  // "when" = the reply option that shows the field; hidden fields are not validated.
  const fields = {
    name:    { el: byId('contact-name-input'),      err: byId('contact-name-error') },
    subject: { el: byId('contact-subject-select'),  err: byId('contact-subject-error') },
    reply:   { el: byId('contact-reply-group'),     err: byId('contact-reply-error'), focusEl: () => replyRadios[0] },
    email:   { el: byId('contact-email-input'),     err: byId('contact-email-error'), when: 'email' },
    country: { el: countryBtn,                      err: byId('contact-country-error'), when: 'phone' },
    phone:   { el: phoneInput,                      err: byId('contact-phone-error'), when: 'phone' },
    date:    { el: dateBtn,                         err: byId('contact-call-date-error'), when: 'phone' },
    time:    { el: byId('contact-call-time-group'), err: byId('contact-call-time-error'), when: 'phone',
               focusEl: () => timeSelects.find(s => !s.value) || timeSelects[0] },
    message: { el: message,                         err: byId('contact-message-error') },
  };

  const rules = {
    name: () => fields.name.el.value.trim().length >= 2 || 'Enter your full name (at least 2 characters).',
    subject: () => fields.subject.el.value !== '' || 'Choose a subject.',
    reply: () => replyMode() !== '' || 'Choose how you would like me to reply.',
    email: () => {
      const v = fields.email.el.value.trim();
      if (!v) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email address, like name@company.com.';
    },
    country: () => countryValue.value !== '' || 'Choose your country.',
    phone: () => {
      const digits = phoneInput.value;
      if (!digits) return 'Enter your mobile number.';
      if (/\D/.test(digits)) return 'Use digits 0 to 9 only.';
      const c = findCountry(countryValue.value);
      const { min, max } = phoneRule(c);
      if (digits.length < min || digits.length > max) {
        const size = min === max ? `${min}-digit mobile number` : `mobile number of ${min} to ${max} digits`;
        return `Enter a ${size}${c ? ` for ${c.name}` : ''}.`;
      }
      if (c && PHONE_LENGTHS[c.code] && digits.startsWith('0')) return 'Leave out the leading 0. The country code is added for you.';
      return true;
    },
    date: () => {
      const v = dateInput.value;
      if (!v) return 'Choose a date for the call.';
      const d = parseLocal(v);
      if (Number.isNaN(d.getTime())) return 'Enter a valid date.';
      if (d < startOfToday()) return 'Choose today or a later date.';
      if (d > maxDate()) return `Choose a date within the next ${MAX_DAYS} days.`;
      return true;
    },
    time: () => {
      const from = minutesOf('from'), to = minutesOf('to');
      if (from === null || to === null) return 'Choose a start and end time: hour, minutes and AM or PM.';
      if (to <= from) return 'The end time must be later than the start time.';
      if (to - from < 15) return 'Leave at least 15 minutes between the start and end time.';
      if (dateInput.value === isoLocal(new Date())) {
        const now = new Date();
        if (from <= now.getHours() * 60 + now.getMinutes()) return 'That start time has already passed today. Choose a later time.';
      }
      return true;
    },
    message: () => message.value.trim() !== '' || 'Write your message.',
  };

  const isActive = key => !fields[key].when || fields[key].when === replyMode();
  const mark = (key, error) => {
    const { el, err } = fields[key];
    el.setAttribute('aria-invalid', String(!!error));
    err.textContent = error || '';
    refreshStatus();
  };
  // Keeps the "Please fix N fields" message in step as fields are corrected
  const refreshStatus = () => {
    if (status.dataset.state !== 'error') return;
    const left = Object.keys(fields).filter(k => fields[k].el.getAttribute('aria-invalid') === 'true').length;
    if (left) status.textContent = `Please fix ${left} field${left === 1 ? '' : 's'} before sending.`;
    else { status.dataset.state = 'idle'; status.textContent = ''; }
  };
  const check = key => {
    const result = isActive(key) ? rules[key]() : true;
    mark(key, result === true ? '' : result);
    return result === true;
  };

  /* Send stays visible but disabled until every required field on show is filled in correctly */
  const submitBtn = byId('contact-submit-btn');
  const submitHint = byId('contact-submit-hint');
  const updateSend = () => {
    const ready = Object.keys(fields).every(key => !isActive(key) || rules[key]() === true);
    submitBtn.disabled = !ready;
    submitBtn.dataset.state = ready ? 'enabled' : 'disabled';
    submitHint.hidden = ready;
  };
  ['input', 'change'].forEach(ev => form.addEventListener(ev, updateSend));
  setInterval(updateSend, 30000);           // a start time later today can run out while the page is open

  let submitted = false;
  ['name', 'email', 'phone', 'message'].forEach(key => {
    const { el } = fields[key];
    el.addEventListener('blur', () => { if (submitted || el.value) check(key); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(key); });
  });
  fields.subject.el.addEventListener('change', () => check('subject'));
  dateInput.addEventListener('change', () => {
    check('date');
    if (submitted || timeSelects.every(s => s.value)) check('time');
  });
  timeSelects.forEach(sel => sel.addEventListener('change', () => {
    if (submitted || timeSelects.every(s => s.value)) check('time');
  }));

  /* Show the email field or the call fields for the chosen reply */
  const showReplyPanels = () => {
    const mode = replyMode();
    [[emailPanel, 'email'], [callPanel, 'phone']].forEach(([panel, value]) => {
      const on = mode === value;
      panel.hidden = !on;
      panel.dataset.state = on ? 'visible' : 'hidden';
    });
    form.dataset.reply = mode || 'none';
    // Conditional fields are required only while they are shown
    fields.email.el.required = mode === 'email';
    [phoneInput, ...timeSelects].forEach(el => { el.required = mode === 'phone'; });
    [countryBtn, dateBtn].forEach(btn => btn.setAttribute('aria-required', String(mode === 'phone')));
    if (mode !== 'phone') closeDatePicker(false);
    Object.keys(fields).forEach(key => { if (fields[key].when && !isActive(key)) mark(key, ''); });
    if (submitted) check('reply');
  };
  replyRadios.forEach(r => r.addEventListener('change', () => {
    showReplyPanels();
    if (r.checked && r.value === 'email') fields.email.el.focus();
  }));

  const updateCounter = () => { counter.textContent = `${message.value.length} / ${message.maxLength}`; };
  message.addEventListener('input', updateCounter);

  const setStatus = (state, text) => {
    status.dataset.state = state;
    status.textContent = text;
  };

  const formatDate = v => parseLocal(v).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  /* Delivery: FormSubmit (formsubmit.co) emails each message to the address shown on the page, with
     Reply-To set to the visitor, so a plain Reply in Gmail answers them. Pages hosted inside Claude cannot
     reach other sites, so there (or if sending fails) Send opens the visitor's own email app instead. */
  const MAIL_ENDPOINT = to => `https://formsubmit.co/ajax/${encodeURIComponent(to)}`;
  const deliver = async (to, fieldsToSend) => {
    try {
      const res = await fetch(MAIL_ENDPOINT(to), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(fieldsToSend),          // a simple form post: no CORS preflight
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json().catch(() => ({}));
      return res.ok && String(data.success) === 'true';
    } catch {
      return false;                                       // blocked, offline, timed out
    }
  };
  let sending = false;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    submitted = true;
    closeCountries(false);
    closeDatePicker(false);
    const failed = Object.keys(fields).filter(key => !check(key));
    if (failed.length) {
      setStatus('error', `Please fix ${failed.length} field${failed.length === 1 ? '' : 's'} before sending.`);
      const f = fields[failed[0]];
      (f.focusEl ? f.focusEl() : f.el).focus();
      return;
    }

    const sender = fields.name.el.value.trim();
    const first = sender.split(/\s+/)[0];
    const myEmail = byId('contact-email-text').textContent.trim();
    const topic = fields.subject.el.selectedOptions[0].text;
    const lines = [`Name: ${sender}`, `Subject: ${topic}`];
    const mailFields = { Name: sender, Subject: topic };
    let replyLine;
    if (replyMode() === 'email') {
      const email = fields.email.el.value.trim();
      lines.push(`Reply by email: ${email}`);
      Object.assign(mailFields, { 'Preferred reply': 'Email', Email: email, _replyto: email });
      replyLine = `I'll reply to you at ${email}.`;
    } else {
      const c = findCountry(countryValue.value);
      const phone = `${c.dial} ${phoneInput.value.trim()}`;
      const when = `${formatDate(dateInput.value)}, ${timeLabel('from')} to ${timeLabel('to')} (${timeZone})`;
      lines.push(`Reply by phone: ${phone}`, `Best time to call: ${when}`);
      Object.assign(mailFields, { 'Preferred reply': 'Phone call', Phone: phone, 'Best time to call': when });
      replyLine = `I'll call you on ${phone} on ${formatDate(dateInput.value)} ` +
        `between ${timeLabel('from')} and ${timeLabel('to')} (${timeZone}).`;
    }
    const mailSubject = `${topic} from ${sender}`;
    const body = `${lines.join('\n')}\n\n${message.value.trim()}`;
    Object.assign(mailFields, { Message: message.value.trim(), _subject: `Portfolio: ${mailSubject}`, _template: 'table', _captcha: 'false' });

    // 1. Try to send it straight to the inbox
    sending = true;
    submitBtn.disabled = true;
    submitBtn.dataset.state = 'sending';
    submitBtn.textContent = 'Sending…';
    setStatus('sending', 'Sending your message…');
    const sent = await deliver(myEmail, mailFields);
    sending = false;
    submitBtn.textContent = 'Send message';
    if (sent) {
      form.reset();                                       // clears the fields; the thank-you is set after the reset has run
      setTimeout(() => setStatus('success', `Thanks, ${first}! Your message has been sent to my inbox. ${replyLine}`), 0);
      return;
    }

    // 2. Could not send from here: hand the message to the visitor's own email app
    updateSend();

    const mailLink = document.createElement('a');
    mailLink.id = 'contact-email-app-link';
    mailLink.dataset.testid = 'contact-email-app-link';
    mailLink.className = 'btn small';
    mailLink.href = `mailto:${myEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
    mailLink.target = '_blank';
    mailLink.rel = 'noopener';
    mailLink.textContent = 'Open email app';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.id = 'contact-copy-message-btn';
    copyBtn.dataset.testid = 'contact-copy-message-btn';
    copyBtn.className = 'btn small';
    copyBtn.textContent = 'Copy message';
    copyBtn.addEventListener('click', async () => {
      const text = `To: ${myEmail}\nSubject: ${mailSubject}\n\n${body}`;
      try { await navigator.clipboard.writeText(text); copyBtn.textContent = 'Copied'; copyBtn.dataset.state = 'copied'; }
      catch { copyBtn.textContent = 'Copy blocked: select the message and press Ctrl+C'; copyBtn.dataset.state = 'blocked'; }
    });

    setStatus('handoff', `Thanks, ${first}! Your email app should open with your message to ${myEmail} ready. ` +
      `Press Send there to deliver it. ${replyLine}`);
    const help = document.createElement('p');
    help.className = 'status-help';
    help.id = 'contact-status-help';
    help.dataset.testid = 'contact-status-help';
    help.textContent = `Nothing opened? Use Open email app, or copy the message and email it to ${myEmail}.`;
    const row = document.createElement('div');
    row.className = 'status-actions';
    row.append(mailLink, copyBtn);
    status.append(help, row);
    mailLink.click();   // still inside the Send click, so the browser lets the email app open
  });

  form.addEventListener('reset', () => {
    submitted = false;
    Object.keys(fields).forEach(key => mark(key, ''));
    setStatus('idle', '');
    // Wait for the browser to clear the fields, then sync the custom parts
    // (a hidden field keeps a value set from script, so the date is cleared by hand)
    setTimeout(() => {
      selectCountry('', false);
      dateInput.value = '';
      showDate();
      closeDatePicker(false);
      showReplyPanels();
      updateCounter();
      refreshTimeOptions();
      updateSend();
    }, 0);
  });

  showReplyPanels();
  updateCounter();
  applyPhoneLimit();
  showDate();
  refreshTimeOptions();
  updateSend();
}
