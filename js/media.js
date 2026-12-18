/* ============================================================
   Media section: photos and videos.
   - Published items come from js/media-items.js (files in media/).
   - "Add media" stores files in this browser's IndexedDB exactly as
     they are (no compression). Only a small thumbnail is made for the grid.
   - The viewer: previous/next (buttons, arrow keys, swipe, scroll wheel,
     thumbnail strip), full-quality download, full screen, mini player
     (picture-in-picture) for videos, and sharing through the device's
     own share sheet (WhatsApp and every other app), with a fallback list.
   Elements are found by id or data-testid, the same locators a test uses.
   ============================================================ */
{
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  const grid = byId('media-grid');
  const empty = byId('media-empty-text');
  const note = byId('media-note-text');
  const addBtn = byId('media-add-btn');
  const filterBtns = all('[data-testid="media-filter-btn"]');
  const viewer = byId('media-viewer');
  const vTitle = byId('media-viewer-title');
  const vMeta = byId('media-viewer-meta');
  const frame = byId('media-frame');
  const stage = byId('media-stage');
  const strip = byId('media-strip');
  const box = byId('media-viewer-box');   // the full-screen target (browsers refuse a <dialog> itself)
  const prevBtn = byId('media-prev-btn');
  const nextBtn = byId('media-next-btn');
  const dlLink = byId('media-download-link');
  const shareBtn = byId('media-share-btn');
  const sharePanel = byId('media-share-panel');
  const shareText = byId('media-share-text');
  const shareLinks = byId('media-share-links');
  const pipBtn = byId('media-pip-btn');
  const fsBtn = byId('media-fullscreen-btn');
  const removeBtn = byId('media-remove-btn');
  const vStatus = byId('media-viewer-status');
  const addDialog = byId('add-media-dialog');
  const addForm = byId('add-media-form');
  const fileInput = byId('add-media-file-input');
  const dropzone = byId('add-media-dropzone');
  const fileList = byId('add-media-file-list');
  const titleField = byId('add-media-title-field');
  const titleInput = byId('add-media-title-input');
  const addError = byId('add-media-error');
  const progress = byId('add-media-progress');
  const saveBtn = byId('add-media-save-btn');

  const MAX_BYTES = 500 * 1024 * 1024;
  const THUMB_PX = 640;

  /* ---------- Small helpers ---------- */
  const fmtBytes = n => {
    if (!n && n !== 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`;
    if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
    return `${(n / 1024 ** 3).toFixed(2)} GB`;
  };
  const fmtTime = s => {
    if (!isFinite(s)) return '';
    s = Math.round(s);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };
  // "4K", "1080p" for videos; "12 MP" for photos
  const quality = it => {
    if (!it.width || !it.height) return '';
    if (it.type === 'video') {
      const p = Math.min(it.width, it.height);
      return p >= 2160 ? '4K' : p >= 1440 ? '1440p' : p >= 1080 ? '1080p' : p >= 720 ? '720p' : `${p}p`;
    }
    const mp = (it.width * it.height) / 1e6;
    return mp >= 1 ? `${mp.toFixed(mp >= 10 ? 0 : 1)} MP` : `${it.width}×${it.height}`;
  };
  const fileNameOf = it => it.name || decodeURIComponent((it.src.split('?')[0].split('/').pop()) || 'media');
  const slug = t => t.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  const pageUrl = () => location.href.split('#')[0];

  /* ---------- Browser storage (IndexedDB) ---------- */
  const DB_NAME = 'portfolio-media';
  const STORE = 'items';
  let dbPromise = null;
  const db = () => {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) { reject(new Error('IndexedDB is not available')); return; }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  };
  const run = async (mode, fn) => {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req?.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Saving was stopped'));
    });
  };

  /* ---------- The list of items ---------- */
  let items = [];          // every item, published first
  let filter = 'all';
  const visible = () => items.filter(it => filter === 'all' || it.type === filter);

  const publishedItems = () => {
    const used = new Set();
    return (Array.isArray(window.SITE_MEDIA) ? window.SITE_MEDIA : [])
      .filter(m => m && (m.type === 'image' || m.type === 'video') && typeof m.src === 'string' && m.src)
      .map(m => {
        let id = slug(m.src.split('/').pop());
        for (let n = 2; used.has(id); n++) id = `${slug(m.src.split('/').pop())}-${n}`;
        used.add(id);
        return { id, source: 'site', type: m.type, title: m.title || fileNameOf(m), src: m.src, thumb: m.thumb || (m.type === 'image' ? m.src : ''),
                 width: m.width, height: m.height, duration: m.duration, size: m.size, name: fileNameOf(m), mime: '' };
      });
  };

  const browserItems = async () => {
    try {
      const rows = (await run('readonly', s => s.getAll())) || [];
      return rows.sort((a, b) => a.added - b.added).map(r => ({
        ...r, source: 'browser',
        src: URL.createObjectURL(r.blob),
        thumb: r.thumbBlob ? URL.createObjectURL(r.thumbBlob) : '',
      }));
    } catch {
      addBtn.disabled = true;
      note.textContent = 'This browser can’t store files for this site (private browsing?), so Add media is turned off.';
      return [];
    }
  };

  /* ---------- Grid ---------- */
  const PLAY = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const render = () => {
    for (const k of ['all', 'image', 'video']) {
      const el = document.querySelector(`.fcount[data-count="${k}"]`);
      if (el) el.textContent = String(k === 'all' ? items.length : items.filter(i => i.type === k).length);
    }
    const list = visible();
    grid.replaceChildren(...list.map(it => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mcard';
      btn.id = `media-${it.id}-card`;
      btn.dataset.testid = 'media-card';
      btn.dataset.media = it.id;
      btn.dataset.type = it.type;
      btn.dataset.source = it.source;
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', `Open ${it.type === 'video' ? 'video' : 'photo'}: ${it.title}`);
      const box = document.createElement('span');
      box.className = 'mthumb';
      if (it.thumb) {
        const img = document.createElement('img');
        img.src = it.thumb;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        box.append(img);
      } else if (it.type === 'video') {
        const v = document.createElement('video');
        v.src = `${it.src}#t=0.5`;
        v.muted = true;
        v.preload = 'metadata';
        v.setAttribute('playsinline', '');
        v.tabIndex = -1;
        box.append(v);
      }
      if (it.type === 'video') {
        const play = document.createElement('span');
        play.className = 'mplay';
        play.innerHTML = PLAY;
        box.append(play);
      }
      const q = quality(it);
      const badge = [q, it.type === 'video' ? fmtTime(it.duration) : ''].filter(Boolean).join(' · ');
      if (badge) {
        const b = document.createElement('span');
        b.className = 'mbadge';
        b.textContent = badge;
        box.append(b);
      }
      const cap = document.createElement('span');
      cap.className = 'mcap';
      const t = document.createElement('b');
      t.textContent = it.title;
      const meta = document.createElement('span');
      meta.textContent = [it.type === 'video' ? 'Video' : 'Photo', fmtBytes(it.size), it.source === 'browser' ? 'Added in this browser' : '']
        .filter(Boolean).join(' · ');
      cap.append(t, meta);
      btn.append(box, cap);
      btn.addEventListener('click', () => openViewer(it.id));
      li.append(btn);
      return li;
    }));
    grid.setAttribute('aria-busy', 'false');
    grid.dataset.count = String(list.length);
    empty.hidden = list.length > 0;
    empty.textContent = items.length ? `No ${filter === 'video' ? 'videos' : 'photos'} yet.` : 'Nothing here yet. Use Add media to add photos and videos.';
  };
  filterBtns.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    filterBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));

  /* ---------- Viewer ---------- */
  let view = [];     // the items being browsed (the filtered list when the viewer opened)
  let index = 0;
  let opener = null;
  const fileCache = new Map();   // id -> File, for sharing the real file

  const currentVideo = () => frame.querySelector('video');
  const setStatus = t => { vStatus.textContent = t; };

  const updateMeta = it => {
    vMeta.textContent = [`${index + 1} of ${view.length}`, it.width && it.height ? `${it.width} × ${it.height}` : '', quality(it).includes('×') ? '' : quality(it),
                         it.type === 'video' ? fmtTime(it.duration) : '', fmtBytes(it.size)].filter(Boolean).join(' · ');
  };
  const show = i => {
    if (!view.length) return;
    index = (i + view.length) % view.length;
    const it = view[index];
    currentVideo()?.pause();
    viewer.dataset.media = it.id;
    viewer.dataset.type = it.type;
    vTitle.textContent = it.title;
    updateMeta(it);
    let el;
    if (it.type === 'video') {
      el = document.createElement('video');
      el.src = it.src;
      el.controls = true;
      el.preload = 'metadata';
      el.setAttribute('playsinline', '');
      el.id = 'media-video';
      el.dataset.testid = 'media-video';
      if (it.thumb) el.poster = it.thumb;
      el.addEventListener('loadedmetadata', () => {
        if (!it.width && el.videoWidth) { it.width = el.videoWidth; it.height = el.videoHeight; it.duration = el.duration; updateMeta(it); }
      }, { once: true });
      el.addEventListener('enterpictureinpicture', onEnterPip);
      el.addEventListener('leavepictureinpicture', onLeavePip);
    } else {
      el = document.createElement('img');
      el.src = it.src;
      el.alt = it.title;
      el.decoding = 'async';
      el.id = 'media-image';
      el.dataset.testid = 'media-image';
      el.draggable = false;
      el.addEventListener('load', () => {
        if (!it.width && el.naturalWidth) { it.width = el.naturalWidth; it.height = el.naturalHeight; updateMeta(it); }
      }, { once: true });
    }
    frame.replaceChildren(el);
    dlLink.href = it.src;
    dlLink.download = fileNameOf(it);
    dlLink.setAttribute('aria-label', `Download ${it.title} in full quality`);
    pipBtn.hidden = !(it.type === 'video' && document.pictureInPictureEnabled);
    fsBtn.hidden = !(document.fullscreenEnabled || it.type === 'video');
    removeBtn.hidden = it.source !== 'browser';
    removeBtn.dataset.state = 'idle';
    removeBtn.querySelector('span').textContent = 'Remove';
    prevBtn.hidden = nextBtn.hidden = view.length < 2;
    closeShare();
    setStatus('');
    all('button', strip).forEach((b, n) => {
      if (n === index) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
      else b.removeAttribute('aria-current');
    });
    // Keep the real file ready, so Share can send the photo itself (not only a link)
    if (it.source === 'browser') fileCache.set(it.id, new File([it.blob], fileNameOf(it), { type: it.mime || it.blob.type }));
    else if (it.type === 'image' && !fileCache.has(it.id) && (!it.size || it.size < 40 * 1024 * 1024)) {
      fetch(it.src).then(r => (r.ok ? r.blob() : null)).then(b => {
        if (b) fileCache.set(it.id, new File([b], fileNameOf(it), { type: b.type || 'image/jpeg' }));
      }).catch(() => { /* share the link instead */ });
    }
    if (it.source === 'site') history.replaceState(null, '', `#media-${it.id}`);
  };

  const buildStrip = () => {
    strip.replaceChildren(...view.map((it, n) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = 'media-strip-btn';
      b.dataset.media = it.id;
      b.setAttribute('aria-label', `${n + 1}: ${it.title}`);
      if (it.thumb) { const img = document.createElement('img'); img.src = it.thumb; img.alt = ''; img.loading = 'lazy'; b.append(img); }
      else { const s = document.createElement('span'); s.textContent = it.type === 'video' ? '▶' : String(n + 1); b.append(s); }
      if (it.type === 'video') b.classList.add('isvideo');
      b.addEventListener('click', () => show(n));
      li.append(b);
      return li;
    }));
    strip.hidden = view.length < 2;
  };

  const openViewer = id => {
    view = visible();
    if (!view.some(it => it.id === id)) view = items.slice();
    const i = view.findIndex(it => it.id === id);
    if (i < 0) return;
    opener = document.activeElement;
    buildStrip();
    if (typeof viewer.showModal === 'function') { if (!viewer.open) viewer.showModal(); } else viewer.setAttribute('open', '');
    show(i);
    (nextBtn.hidden ? byId('media-viewer-close-btn') : nextBtn).focus({ preventScroll: true });
  };
  const closeViewer = () => { if (viewer.open) viewer.close(); };
  viewer.addEventListener('close', () => {
    const v = currentVideo();
    if (v && document.pictureInPictureElement !== v) v.pause();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (location.hash.startsWith('#media-')) history.replaceState(null, '', pageUrl() + '#media');
    viewer.dataset.media = '';
    (opener?.isConnected ? opener : addBtn).focus({ preventScroll: true });
  });
  byId('media-viewer-close-btn').addEventListener('click', closeViewer);
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));

  // Arrow keys move; they still seek inside a focused video
  viewer.addEventListener('keydown', e => {
    if (e.target.closest('video, input, textarea, .vshare')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
  });
  // Swipe left/right on photos (and on the empty stage around a video)
  let swipe = null;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('video, .vnav') || view.length < 2) return;
    swipe = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointerup', e => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) show(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { swipe = null; });
  // Scroll forward and backward with the mouse wheel or trackpad
  let wheelAt = 0;
  stage.addEventListener('wheel', e => {
    if (view.length < 2) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const now = Date.now();
    if (Math.abs(d) < 12 || now - wheelAt < 450) return;
    wheelAt = now;
    show(index + (d > 0 ? 1 : -1));
  }, { passive: false });

  /* Full screen (maximise) */
  const fsLabel = () => {
    const on = !!document.fullscreenElement;
    fsBtn.dataset.state = on ? 'on' : 'off';
    fsBtn.querySelector('span').textContent = on ? 'Exit full screen' : 'Full screen';
  };
  fsBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (box.requestFullscreen && document.fullscreenEnabled) await box.requestFullscreen();
      else currentVideo()?.webkitEnterFullscreen?.();      // iPhone: video-only full screen
    } catch { setStatus('Full screen isn’t available in this browser.'); }
  });
  document.addEventListener('fullscreenchange', fsLabel);

  /* Mini player (minimise): the video keeps playing in a small window while the page is used */
  const pipHolder = document.createElement('div');
  pipHolder.id = 'media-pip-holder';
  pipHolder.hidden = true;
  document.body.append(pipHolder);
  let pipFrom = null;
  pipBtn.addEventListener('click', async () => {
    const v = currentVideo();
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else { if (v.paused) await v.play().catch(() => {}); await v.requestPictureInPicture(); }
    } catch { setStatus('The mini player isn’t available for this video in this browser.'); }
  });
  function onEnterPip(e) {
    // Keep the video playing in the mini window and give the page back
    pipFrom = { view, index };
    pipHolder.append(e.target);
    closeViewer();
  }
  function onLeavePip(e) {
    const v = e.target;
    if (!pipFrom) return;
    const keepPlaying = !v.paused;
    const back = pipFrom;
    pipFrom = null;
    if (!keepPlaying) { v.remove(); return; }
    // "Back to tab" from the mini player: maximise into the viewer again, still playing
    view = back.view;
    buildStrip();
    if (!viewer.open) viewer.showModal();
    show(back.index);
    const t = v.currentTime;
    const nv = currentVideo();
    if (nv) { nv.currentTime = t; nv.play().catch(() => {}); }
    v.remove();
  }

  /* Share: the device's share sheet first (WhatsApp and every installed app), a list of sites otherwise */
  const SHARE_SITES = [
    ['WhatsApp', (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}`],
    ['Telegram', (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`],
    ['Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`],
    ['X', (u, t) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`],
    ['LinkedIn', u => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`],
    ['Email', (u, t) => `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(u)}`],
  ];
  const closeShare = () => { sharePanel.hidden = true; shareBtn.setAttribute('aria-expanded', 'false'); };
  const linkFor = it => (it.source === 'site' ? `${pageUrl()}#media-${it.id}` : '');
  const openShareList = it => {
    const url = linkFor(it);
    shareLinks.replaceChildren();
    if (!url) {
      shareText.textContent = 'This file is saved only in this browser, so it has no web link. Download it, then share the file from your device.';
    } else {
      shareText.textContent = 'Share to';
      for (const [name, make] of SHARE_SITES) {
        const a = document.createElement('a');
        a.href = make(url, it.title);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'vsharebtn';
        a.dataset.testid = 'media-share-site-link';
        a.dataset.site = name.toLowerCase();
        a.textContent = name;
        shareLinks.append(a);
      }
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'vsharebtn';
      copy.id = 'media-copy-link-btn';
      copy.dataset.testid = 'media-copy-link-btn';
      copy.textContent = 'Copy link';
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; setStatus('Link copied.'); }
        catch { setStatus(`Copying was blocked. The link is: ${url}`); }
      });
      shareLinks.append(copy);
    }
    sharePanel.hidden = false;
    shareBtn.setAttribute('aria-expanded', 'true');
  };
  shareBtn.addEventListener('click', async () => {
    const it = view[index];
    if (!it) return;
    if (!sharePanel.hidden) { closeShare(); return; }
    const url = linkFor(it);
    const file = fileCache.get(it.id);
    const data = { title: it.title };
    if (file && navigator.canShare?.({ files: [file] })) { data.files = [file]; data.text = url ? `${it.title} ${url}` : it.title; }
    else if (url) { data.url = url; data.text = it.title; }
    if (navigator.share && (data.files || data.url)) {
      try {
        await navigator.share(data);
        setStatus('Shared.');
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;     // the person closed the share sheet
      }
    }
    openShareList(it);
  });

  /* Remove (only items added in this browser): click twice */
  let removeTimer = 0;
  removeBtn.addEventListener('click', async () => {
    const it = view[index];
    if (!it || it.source !== 'browser') return;
    if (removeBtn.dataset.state !== 'confirm') {
      removeBtn.dataset.state = 'confirm';
      removeBtn.querySelector('span').textContent = 'Click again to remove';
      clearTimeout(removeTimer);
      removeTimer = setTimeout(() => { removeBtn.dataset.state = 'idle'; removeBtn.querySelector('span').textContent = 'Remove'; }, 4000);
      return;
    }
    clearTimeout(removeTimer);
    try { await run('readwrite', s => s.delete(it.id)); } catch { setStatus('Couldn’t remove it. Try again.'); return; }
    URL.revokeObjectURL(it.src);
    if (it.thumb) URL.revokeObjectURL(it.thumb);
    fileCache.delete(it.id);
    items = items.filter(x => x.id !== it.id);
    view = view.filter(x => x.id !== it.id);
    render();
    if (!view.length) { closeViewer(); return; }
    buildStrip();
    show(Math.min(index, view.length - 1));
    setStatus(`Removed “${it.title}”.`);
  });

  /* ---------- Add media ---------- */
  let picked = [];
  const kindOf = f => (/^image\//.test(f.type) ? 'image' : /^video\//.test(f.type) ? 'video' : '');
  const showPicked = () => {
    fileList.replaceChildren(...picked.map(p => {
      const li = document.createElement('li');
      li.dataset.testid = 'add-media-file-item';
      li.dataset.state = p.error ? 'error' : 'ok';
      const n = document.createElement('b');
      n.textContent = p.file.name;
      const m = document.createElement('span');
      m.textContent = p.error || `${kindOf(p.file) === 'video' ? 'Video' : 'Photo'} · ${fmtBytes(p.file.size)}`;
      li.append(n, m);
      return li;
    }));
    const okCount = picked.filter(p => !p.error).length;
    saveBtn.disabled = okCount === 0;
    saveBtn.textContent = okCount > 1 ? `Add ${okCount} files` : 'Add media';
    titleField.hidden = okCount !== 1;
  };
  const pick = files => {
    picked = [...files].map(file => {
      let error = '';
      if (!kindOf(file)) error = 'Not a photo or video';
      else if (file.size > MAX_BYTES) error = `Too large (${fmtBytes(file.size)}); the limit is 500 MB`;
      else if (file.size === 0) error = 'The file is empty';
      else if (kindOf(file) === 'video' && document.createElement('video').canPlayType(file.type) === '') error = 'This browser can’t play this video format. Use MP4 (H.264) or WebM';
      return { file, error };
    });
    addError.textContent = '';
    showPicked();
  };
  fileInput.addEventListener('change', () => pick(fileInput.files));
  ['dragenter', 'dragover'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.dataset.state = 'over'; }));
  ['dragleave', 'drop'].forEach(ev => dropzone.addEventListener(ev, () => { dropzone.dataset.state = 'idle'; }));
  dropzone.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer?.files?.length) pick(e.dataTransfer.files); });

  // Reads size and makes a small JPEG thumbnail for the grid. The original file is stored untouched.
  const canvasThumb = (src, w, h) => {
    const scale = Math.min(1, THUMB_PX / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', 0.82));
  };
  const describeImage = async file => {
    let bmp;
    try { bmp = await createImageBitmap(file); } catch { throw new Error('This browser can’t open this image'); }
    const out = { width: bmp.width, height: bmp.height, thumbBlob: await canvasThumb(bmp, bmp.width, bmp.height) };
    bmp.close?.();
    return out;
  };
  const describeVideo = file => new Promise((resolve, reject) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(file);
    const done = (fn, x) => { clearTimeout(timer); URL.revokeObjectURL(url); fn(x); };
    const timer = setTimeout(() => done(reject, new Error('The video took too long to open')), 20000);
    v.muted = true;
    v.preload = 'auto';
    v.setAttribute('playsinline', '');
    v.onerror = () => done(reject, new Error('This browser can’t play this video'));
    v.onloadedmetadata = () => {
      if (!v.videoWidth) { done(reject, new Error('This browser can’t play this video')); return; }
      v.currentTime = Math.min(1, (v.duration || 2) / 3);
    };
    v.onseeked = async () => {
      let thumbBlob = null;
      try { thumbBlob = await canvasThumb(v, v.videoWidth, v.videoHeight); } catch { /* no thumbnail */ }
      done(resolve, { width: v.videoWidth, height: v.videoHeight, duration: v.duration, thumbBlob });
    };
    v.src = url;
  });

  const openAdd = () => {
    addForm.reset();
    picked = [];
    showPicked();
    addError.textContent = '';
    progress.hidden = true;
    if (typeof addDialog.showModal === 'function') addDialog.showModal(); else addDialog.setAttribute('open', '');
    fileInput.focus();
  };
  addBtn.addEventListener('click', openAdd);
  [byId('add-media-close-btn'), byId('add-media-cancel-btn')].forEach(b => b.addEventListener('click', () => addDialog.close()));
  addDialog.addEventListener('click', e => { if (e.target === addDialog) addDialog.close(); });
  addDialog.addEventListener('close', () => { if (!addDialog.dataset.added) addBtn.focus({ preventScroll: true }); delete addDialog.dataset.added; });

  addForm.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = picked.filter(p => !p.error);
    if (!ok.length) { addError.textContent = 'Choose at least one photo or video.'; return; }
    const need = ok.reduce((n, p) => n + p.file.size, 0);
    try {
      const est = await navigator.storage?.estimate?.();
      if (est && est.quota - est.usage < need * 1.1) {
        addError.textContent = `Not enough space in this browser: ${fmtBytes(need)} needed, ${fmtBytes(est.quota - est.usage)} free.`;
        return;
      }
      navigator.storage?.persist?.();
    } catch { /* estimate not available: try anyway */ }
    saveBtn.disabled = true;
    progress.hidden = false;
    const bar = progress.firstElementChild;
    const added = [];
    for (let n = 0; n < ok.length; n++) {
      const { file } = ok[n];
      bar.style.width = `${Math.round((n / ok.length) * 100)}%`;
      addError.textContent = `Saving ${n + 1} of ${ok.length}: ${file.name}`;
      try {
        const kind = kindOf(file);
        const info = kind === 'image' ? await describeImage(file) : await describeVideo(file);
        const row = {
          id: (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`),
          type: kind,
          title: (ok.length === 1 && titleInput.value.trim()) || file.name.replace(/\.[^.]+$/, ''),
          name: file.name,
          mime: file.type,
          size: file.size,
          added: Date.now() + n,
          blob: file,                 // the original, byte for byte
          ...info,
        };
        await run('readwrite', s => s.put(row));
        added.push({ ...row, source: 'browser', src: URL.createObjectURL(file), thumb: row.thumbBlob ? URL.createObjectURL(row.thumbBlob) : '' });
      } catch (err) {
        ok[n].error = err?.name === 'QuotaExceededError' ? 'Not enough space in this browser' : (err?.message || 'Couldn’t save this file');
      }
    }
    bar.style.width = '100%';
    items = items.concat(added);
    filter = 'all';
    filterBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filter === 'all')));
    render();
    const failed = ok.filter(p => p.error);
    if (failed.length) {
      picked = failed;
      showPicked();
      progress.hidden = true;
      addError.textContent = added.length ? `${added.length} added. These couldn’t be added:` : 'These couldn’t be added:';
      return;
    }
    addDialog.dataset.added = 'true';
    addDialog.close();
    if (added.length) byId(`media-${added[0].id}-card`)?.focus();
  });

  /* ---------- Start ---------- */
  const openFromHash = () => {
    const m = location.hash.match(/^#media-(.+)$/);
    if (m && items.some(it => it.id === m[1]) && viewer.dataset.media !== m[1]) openViewer(m[1]);
  };
  (async () => {
    items = publishedItems();
    render();
    items = items.concat(await browserItems());
    render();
    openFromHash();
  })();
  window.addEventListener('hashchange', openFromHash);
}
