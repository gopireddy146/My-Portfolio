/* Drafts: a private folder. The files in drafts/data are encrypted (AES-256-GCM, key from
   the password with PBKDF2-SHA256). This page asks for the password, unlocks the list of
   files, and unlocks each file only when it is opened or downloaded. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const DATA = 'data/';
  const KEEP = 'drafts-key-v1'; // this tab only (sessionStorage): cleared when the tab closes or on Lock
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const mb = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
  const b64 = { to: buf => btoa(String.fromCharCode(...new Uint8Array(buf))), from: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)) };
  const TYPES = { pdf: 'application/pdf', zip: 'application/zip' };
  let key = null, meta = null, M = null;

  /* ---------- crypto ---------- */
  async function loadMeta() {
    if (!meta) {
      const r = await fetch(DATA + 'meta.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error('meta');
      meta = await r.json();
    }
    return meta;
  }
  async function deriveKey(password) {
    const m = await loadMeta();
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64.from(m.salt), iterations: m.iterations, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }
  const open = (k, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12));
  async function fetchBytes(path, label) {
    const res = await fetch(DATA + path, { cache: 'no-cache' });
    if (!res.ok) throw new Error('fetch ' + res.status);
    const total = +res.headers.get('content-length') || 0;
    if (!label || !res.body || !res.body.getReader) return res.arrayBuffer();
    const reader = res.body.getReader(), parts = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      parts.push(value); got += value.length;
      toast(`Getting ${label}: ${mb(got)}${total ? ' of ' + mb(total) : ''}`, true);
    }
    const out = new Uint8Array(got); let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out.buffer;
  }
  async function unlockManifest(k) {
    const plain = await open(k, await fetchBytes('manifest.bin'));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  async function fileBytes(blob, label) {
    const plain = await open(key, await fetchBytes(blob + '.bin', label));
    return plain;
  }

  /* ---------- lock screen ---------- */
  const form = $('drafts-unlock-form'), input = $('drafts-password-input'), err = $('drafts-unlock-error'), go = $('drafts-unlock-btn');
  function showError(msg) { err.textContent = msg; err.hidden = false; input.setAttribute('aria-invalid', 'true'); }
  input.addEventListener('input', () => { err.hidden = true; input.removeAttribute('aria-invalid'); });
  $('drafts-show-password-btn').addEventListener('click', e => {
    const show = input.type === 'password'; input.type = show ? 'text' : 'password';
    e.currentTarget.setAttribute('aria-pressed', String(show));
    e.currentTarget.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    input.focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (go.getAttribute('aria-busy') === 'true') return;
    const pw = input.value;
    if (!pw) { showError('Please enter the password.'); input.focus(); return; }
    if (!window.crypto || !crypto.subtle) { showError('This browser cannot open Drafts. Please use an up-to-date browser.'); return; }
    go.setAttribute('aria-busy', 'true'); go.textContent = 'Checking…';
    try {
      const k = await deriveKey(pw);
      let manifest;
      try { manifest = await unlockManifest(k); }
      catch (x) {
        if (x && x.name === 'OperationError') {
          await new Promise(r => setTimeout(r, 700));
          showError('That password is not right. Please try again.'); input.select(); return;
        }
        throw x;
      }
      key = k; M = manifest;
      try { sessionStorage.setItem(KEEP, JSON.stringify({ salt: meta.salt, k: b64.to(await crypto.subtle.exportKey('raw', k)) })); } catch {}
      input.value = '';
      showOpen();
    } catch {
      showError('Drafts could not be opened. Check your internet connection and try again.');
    } finally {
      go.removeAttribute('aria-busy'); go.textContent = 'Open drafts';
    }
  });
  function lock() {
    try { sessionStorage.removeItem(KEEP); } catch {}
    key = null; M = null;
    $('drafts-file-list').innerHTML = ''; $('drafts-summary-cols').innerHTML = '';
    document.body.dataset.state = 'locked';
    $('drafts-open-screen').hidden = true; $('drafts-lock-screen').hidden = false;
    err.hidden = true; input.focus();
  }
  $('drafts-lock-btn').addEventListener('click', lock);

  /* ---------- open: figures, summary ---------- */
  function showOpen() {
    document.body.dataset.state = 'open';
    $('drafts-lock-screen').hidden = true; $('drafts-open-screen').hidden = false;
    const folders = [...new Set(M.items.map(i => i.folder).filter(Boolean))];
    const updated = M.items.filter(i => i.status === 'updated').length;
    $('drafts-figures').innerHTML = [[M.items.length, 'files'], [folders.length, 'folders'], ...(updated ? [[updated, 'updated']] : [])]
      .map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join('');
    $('drafts-download-all-size').textContent = `(${mb(M.all.size)})`;
    const s = M.summary;
    if (s) {
      const box = (cls, n, title, list, note) => `<div class="sbox ${cls}"><span class="n">${n}</span><h3>${esc(title)}</h3><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${note ? `<p>${esc(note)}</p>` : ''}</div>`;
      $('drafts-summary-cols').innerHTML =
        (s.added ? box('hot', s.added.length, 'Added or corrected', s.added) : '') +
        (s.checked ? box('', M.items.length, 'Checked and fine', s.checked) : '') +
        (s.missing ? box('', s.missing.length, 'Not in the folder yet', s.missing, s.missingNote) : '');
      $('drafts-summary').hidden = false;
    }
    render();
    $('drafts-title').focus({ preventScroll: true });
  }

  /* ---------- folder browser ---------- */
  const DIR = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2h8.4A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill="currentColor"/></svg>';
  const folderOf = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    return [...new Set(M.items.map(i => i.folder).filter(Boolean))].find(f => slug(f) === h) || '';
  };
  function fileRow(it) {
    const id = slug(it.name);
    const count = it.kind === 'pdf' ? (it.pages ? it.pages + ' pages' : 'PDF') : it.entries ? it.entries.filter(e => !e[0].endsWith('/')).length + ' files inside' : '';
    const pill = it.status === 'updated' ? '<span class="pill up">Updated</span>' : '<span class="pill ok">Checked</span>';
    const view = it.kind === 'pdf'
      ? `<button type="button" class="btn small" data-testid="drafts-file-open-btn" data-file="${esc(id)}" data-act="open">Open</button>`
      : it.entries ? `<button type="button" class="btn small" data-testid="drafts-file-inside-btn" data-file="${esc(id)}" data-act="inside">What's inside</button>` : '';
    const list = (h, a) => a && a.length ? `<h4>${h}</h4><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const jump = it.jump ? `<button type="button" class="btn solid" data-testid="drafts-file-jump-btn" data-file="${esc(id)}" data-act="jump">Open at ${esc(it.jumplabel || 'page ' + it.jump)} (page ${+it.jump})</button>` : '';
    const details = it.changed || it.checked ? `<details class="more" data-testid="drafts-file-details" data-file="${esc(id)}"><summary>${it.status === 'updated' ? 'What changed, and what I checked' : 'What I checked'}</summary>${list('Changed in this draft', it.changed)}${list('Checked', it.checked)}${jump}</details>` : '';
    return `<li class="fitem" data-testid="drafts-file-row" data-file="${esc(id)}" data-status="${esc(it.status || '')}">
      <div class="frow"><span class="ico ${it.kind === 'zip' ? 'zip' : 'pdf'}" aria-hidden="true">${esc((it.kind || 'file').toUpperCase())}</span>
      <div><div class="nm">${esc(it.name)}</div><div class="meta"><span>${mb(it.size)}${count ? ' · ' + count : ''}</span>${pill}</div></div>
      <div class="acts">${view}<button type="button" class="btn solid" data-testid="drafts-file-download-btn" data-file="${esc(id)}" data-act="download">Download</button></div></div>${details}</li>`;
  }
  function folderRow(name) {
    const n = M.items.filter(i => i.folder === name), u = n.filter(i => i.status === 'updated').length;
    return `<li class="fitem fold"><div class="frow"><span class="ico dir" aria-hidden="true">${DIR}</span>
      <div><div class="nm"><a href="#${slug(name)}" data-testid="drafts-folder-link" data-folder="${esc(slug(name))}">${esc(name)}</a></div>
      <div class="meta"><span>${n.length} files</span>${u ? `<span class="pill up">${u} updated</span>` : ''}</div></div>
      <div class="acts"><span class="btn small" aria-hidden="true">Open folder</span></div></div></li>`;
  }
  function render() {
    if (!M) return;
    const folder = folderOf(), top = M.top || 'notes';
    const folders = [...new Set(M.items.map(i => i.folder).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const crumbs = [`<a href="#" data-testid="drafts-crumb-link">Drafts</a>`, '<span class="sep">/</span>',
      folder ? `<a href="#" data-testid="drafts-crumb-link">${esc(top)}</a>` : `<span aria-current="page">${esc(top)}</span>`];
    if (folder) crumbs.push('<span class="sep">/</span>', `<span aria-current="page">${esc(folder)}</span>`);
    $('drafts-crumbs').innerHTML = crumbs.join('');
    const files = M.items.filter(i => i.folder === folder).sort((a, b) => a.name.localeCompare(b.name));
    $('drafts-file-list').innerHTML = (folder ? '' : folders.map(folderRow).join('')) + files.map(fileRow).join('');
    $('drafts-file-list').dataset.folder = folder ? slug(folder) : 'top';
  }
  addEventListener('hashchange', render);
  $('drafts-crumbs').addEventListener('click', e => {
    if (e.target.closest('a[href="#"]')) { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); render(); }
  });

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, stay) {
    const t = $('drafts-toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); if (!stay) toastTimer = setTimeout(() => { t.hidden = true; }, 3800);
  }

  /* ---------- downloads ---------- */
  let busy = false;
  async function download(blob, name, kind) {
    if (busy) { toast('One download at a time, please wait.'); return; }
    busy = true;
    try {
      const bytes = await fileBytes(blob, name);
      const url = URL.createObjectURL(new Blob([bytes], { type: TYPES[kind] || 'application/octet-stream' }));
      const a = document.createElement('a'); a.href = url; a.download = name; a.hidden = true;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast(`${name} downloaded`);
    } catch {
      toast(`Could not download ${name}. Please try again.`);
    } finally { busy = false; }
  }
  $('drafts-download-all-btn').addEventListener('click', () => M && download(M.all.blob, M.all.name, 'zip'));

  /* ---------- row actions ---------- */
  $('drafts-file-list').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]'); if (!b || !M) return;
    const it = M.items.find(i => slug(i.name) === b.dataset.file); if (!it) return;
    if (b.dataset.act === 'download') download(it.blob, it.name, it.kind);
    if (b.dataset.act === 'open') openPdf(it, 1);
    if (b.dataset.act === 'jump') openPdf(it, +it.jump);
    if (b.dataset.act === 'inside') openZip(it);
  });

  /* ---------- zip contents ---------- */
  function openZip(it) {
    $('drafts-zip-title').textContent = it.name;
    $('drafts-zip-tree').innerHTML = it.entries.map(([p, s]) => {
      const dir = p.endsWith('/'), parts = p.replace(/\/$/, '').split('/'), depth = parts.length - 1;
      return `<li style="padding-left:${depth * 14}px"${dir ? ' class="d"' : ''}>${esc(parts[depth])}${dir ? '/' : `<span class="s">${mb(s)}</span>`}</li>`;
    }).join('');
    $('drafts-zip-viewer').showModal();
  }
  $('drafts-zip-close-btn').addEventListener('click', () => $('drafts-zip-viewer').close());

  /* ---------- PDF reader (PDF.js, shipped in drafts/lib) ---------- */
  const viewer = $('drafts-viewer'), pagesEl = $('drafts-viewer-pages');
  let pdfjs = null, task = null, doc = null, cur = null, zoom = 1, ratio = 1.414, observer = null, rendered = new Map(), current = 1;
  async function lib() {
    if (!pdfjs) {
      pdfjs = await import(new URL('lib/pdf.min.js', location.href).href);
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', location.href).href;
    }
    return pdfjs;
  }
  const slotWidth = () => Math.min(pagesEl.clientWidth - 16, 980) * zoom;
  function layout() {
    const w = slotWidth();
    pagesEl.querySelectorAll('.pgslot').forEach(s => { s.style.width = w + 'px'; s.style.height = w * (+s.dataset.r || ratio) + 'px'; });
  }
  async function renderPage(slot) {
    const n = +slot.dataset.p; if (!doc || slot.dataset.done === String(zoom)) return;
    slot.dataset.done = String(zoom);
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    slot.dataset.r = base.height / base.width; layout();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = page.getViewport({ scale: (slotWidth() / base.width) * dpr });
    const c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    await page.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise;
    slot.querySelector('canvas')?.remove(); slot.prepend(c); rendered.set(n, slot);
    if (rendered.size > 14) for (const [k, s] of rendered) if (Math.abs(k - current) > 7) { s.querySelector('canvas')?.remove(); delete s.dataset.done; rendered.delete(k); }
  }
  function track() {
    const top = pagesEl.scrollTop + 60;
    for (const s of pagesEl.querySelectorAll('.pgslot')) if (s.offsetTop + s.offsetHeight > top) { current = +s.dataset.p; break; }
    const el = $('drafts-viewer-page'), n = doc ? doc.numPages : 0;
    el.textContent = innerWidth > 640 ? `Page ${current} of ${n}` : `${current} / ${n}`;
    el.dataset.page = current; el.dataset.pages = n; el.setAttribute('aria-label', `Page ${current} of ${n}`);
  }
  pagesEl.addEventListener('scroll', track, { passive: true });
  function goTo(n) {
    if (!doc) return; n = Math.max(1, Math.min(doc.numPages, n));
    pagesEl.querySelector(`.pgslot[data-p="${n}"]`)?.scrollIntoView({ block: 'start' });
  }
  async function openPdf(it, at) {
    cur = it; zoom = 1; rendered = new Map(); current = at || 1;
    $('drafts-viewer-title').textContent = it.name; $('drafts-viewer-page').textContent = '';
    pagesEl.innerHTML = '<p class="vmsg">Opening the PDF…</p>';
    viewer.showModal();
    try {
      const [p, bytes] = await Promise.all([lib(), fileBytes(it.blob, it.name)]);
      $('drafts-toast').hidden = true;
      task = p.getDocument({ data: new Uint8Array(bytes) });
      doc = await task.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 }); ratio = first.height / first.width;
      pagesEl.innerHTML = Array.from({ length: doc.numPages }, (_, i) => `<div class="pgslot" data-testid="drafts-pdf-page" data-p="${i + 1}"><span class="num">${i + 1}</span></div>`).join('');
      layout();
      observer?.disconnect();
      observer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) renderPage(e.target); }), { root: pagesEl, rootMargin: '800px 0px' });
      pagesEl.querySelectorAll('.pgslot').forEach(s => observer.observe(s));
      goTo(at || 1); track();
    } catch {
      $('drafts-toast').hidden = true;
      pagesEl.innerHTML = '<p class="vmsg">This PDF could not be opened here. You can still download it.</p>';
    }
  }
  viewer.addEventListener('close', () => { observer?.disconnect(); if (task) task.destroy(); task = null; doc = null; pagesEl.innerHTML = ''; });
  $('drafts-viewer-close-btn').addEventListener('click', () => viewer.close());
  $('drafts-viewer-prev-btn').addEventListener('click', () => goTo(current - 1));
  $('drafts-viewer-next-btn').addEventListener('click', () => goTo(current + 1));
  function setZoom(z) {
    if (!doc) return;
    const keep = current; zoom = Math.max(0.6, Math.min(2.5, z));
    rendered.forEach(s => delete s.dataset.done); rendered.clear();
    pagesEl.querySelectorAll('.pgslot canvas').forEach(c => c.remove());
    layout(); goTo(keep);
    pagesEl.querySelectorAll('.pgslot').forEach(s => { observer.unobserve(s); observer.observe(s); });
  }
  $('drafts-viewer-in-btn').addEventListener('click', () => setZoom(zoom + 0.25));
  $('drafts-viewer-out-btn').addEventListener('click', () => setZoom(zoom - 0.25));
  $('drafts-viewer-download-btn').addEventListener('click', () => cur && download(cur.blob, cur.name, cur.kind));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
  });
  addEventListener('resize', () => { if (doc) setZoom(zoom); });

  /* ---------- start: reopen in this tab if already unlocked ---------- */
  (async () => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch {}
    if (saved && saved.k) {
      try {
        const m = await loadMeta();
        if (saved.salt === m.salt) {
          const k = await crypto.subtle.importKey('raw', b64.from(saved.k), { name: 'AES-GCM' }, true, ['decrypt']);
          M = await unlockManifest(k); key = k; showOpen(); return;
        }
      } catch {}
      try { sessionStorage.removeItem(KEEP); } catch {}
    }
    input.focus();
  })();
})();
