/* ============================================================
   Learn section behaviour: copy buttons on code, notes
   filters and the unlock dialog. Elements are found by id or
   data-testid, the same locators a test would use.
   ============================================================ */
{
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Module list: closed by default on small screens ---------- */
  const modules = byId('lesson-modules');
  if (modules && window.matchMedia('(max-width:1020px)').matches) modules.open = false;
  const current = document.querySelector('.side a[aria-current]');
  if (current && modules?.open) current.scrollIntoView({ block: 'center' });

  /* ---------- Course cards: "+N more" shows every module ---------- */
  all('.morebtn').forEach(btn => {
    const list = byId(btn.getAttribute('aria-controls'));
    if (!list) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      all('li.more', list).forEach(li => { li.hidden = !open; });
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Show less' : `+${btn.dataset.more} more`;
      // Keyboard users land on the first module that just appeared
      if (open) list.querySelector('li.more a')?.focus({ preventScroll: true });
    });
  });

  /* ---------- Copy buttons on code blocks ---------- */
  all('.prose .hl').forEach((box, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code';
    btn.dataset.testid = 'code-copy-btn';
    btn.dataset.state = 'idle';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', `Copy code example ${i + 1}`);
    btn.addEventListener('click', async () => {
      const text = box.querySelector('pre').innerText;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.dataset.state = 'copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(box.querySelector('pre'));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        btn.textContent = 'Press Ctrl+C';
        btn.dataset.state = 'selected';
      }
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.textContent = 'Copy'; btn.dataset.state = 'idle'; }, 1800);
    });
    box.append(btn);
  });

  /* ---------- Notes: subject filters ---------- */
  const filterBtns = all('[data-testid="notes-filter-btn"]');
  const noteCards = all('[data-testid="note-card"]');
  const count = byId('notes-count-text');
  filterBtns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    let shown = 0;
    noteCards.forEach(c => {
      const match = f === 'all' || c.dataset.subject === f;
      c.hidden = !match;
      if (match) shown++;
    });
    filterBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (count) count.textContent = `Showing ${shown} of ${noteCards.length} notes`;
  }));

  /* ---------- Notes: unlock dialog ---------- */
  // Payment links live in js/payment-links.js so they can be changed without rebuilding the pages.
  const dialog = byId('note-dialog');
  if (dialog) {
    const slug = dialog.dataset.note;
    const links = (window.PAYMENT_LINKS || {})[slug] || {};
    const email = window.PAYMENT_EMAIL || 'gopireddy1426@gmail.com';
    let missing = 0;
    all('.paylink', dialog).forEach(a => {
      const url = links[a.dataset.option];
      if (url && /^https:\/\//.test(url)) {
        a.href = url;
        a.removeAttribute('aria-disabled');
        a.dataset.state = 'ready';
      } else {
        missing++;
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('role', 'link');
        a.dataset.state = 'soon';
        a.textContent = 'Payment link coming soon';
      }
    });
    if (missing) {
      const note = byId('note-pay-note');
      const title = byId('note-title')?.textContent || 'these notes';
      note.textContent = 'Online payment is being set up. To buy now, email ';
      const mail = document.createElement('a');
      mail.href = `mailto:${email}?subject=${encodeURIComponent('Notes: ' + title)}`;
      mail.textContent = email;
      mail.id = 'note-buy-email-link';
      mail.dataset.testid = 'note-buy-email-link';
      note.append(mail, document.createTextNode(' with the notes name and the option you want.'));
    }
    let opener = null;
    const open = btn => {
      opener = btn;
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    };
    all('[data-testid="note-unlock-btn"], [data-testid="note-unlock-btn-2"]').forEach(b => b.addEventListener('click', () => open(b)));
    byId('note-dialog-close-btn').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => opener?.focus());
  }
}
