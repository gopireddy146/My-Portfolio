/* ============================================================
   Media section: photos and videos.
   - Published items come from js/media-items.js (files in media/).
   - "Add media" stores files in this browser's IndexedDB exactly as
     they are (no compression). Only a small thumbnail is made for the grid.
   - Edit changes the title and can swap the file; Delete removes it.
     Published items can be edited or deleted too: those changes are kept
     in this browser (other visitors still see the original).
   - The viewer: previous/next (buttons, arrow keys, swipe that follows the
     finger, scroll wheel, thumbnail strip), full-quality download, full
     screen, a video player with its own controls (play, seek, mute, a ⋮ menu
     with Download, Playback speed and Mini player that closes on any tap
     outside it), and sharing through the device's own share sheet.
   Elements are found by id or data-testid, the same locators a test uses.
   ============================================================ */
{
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  const grid = byId('media-grid');
  const empty = byId('media-empty-text');
  const note = byId('media-note-text');
  const hiddenLine = byId('media-hidden-text');
  const hiddenCountText = byId('media-hidden-count-text');
  const restoreBtn = byId('media-restore-btn');
  const addBtn = byId('media-add-btn');
  const filterBtns = all('[data-testid="media-filter-btn"]');
  const viewer = byId('media-viewer');
  const box = byId('media-viewer-box');   // the full-screen target (browsers refuse a <dialog> itself)
  const vTitle = byId('media-viewer-title');
  const vMeta = byId('media-viewer-meta');
  const frame = byId('media-frame');
  const stage = byId('media-stage');
  const strip = byId('media-strip');
  const prevBtn = byId('media-prev-btn');
  const nextBtn = byId('media-next-btn');
  const dlLink = byId('media-download-link');
  const shareBtn = byId('media-share-btn');
  const sharePanel = byId('media-share-panel');
  const shareText = byId('media-share-text');
  const shareLinks = byId('media-share-links');
  const pipBtn = byId('media-pip-btn');
  const fsBtn = byId('media-fullscreen-btn');
  const editBtn = byId('media-edit-btn');
  const deleteBtn = byId('media-delete-btn');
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
  const editDialog = byId('edit-media-dialog');
  const editForm = byId('edit-media-form');
  const editThumb = byId('edit-media-thumb');
  const editName = byId('edit-media-file-name');
  const editMeta = byId('edit-media-file-meta');
  const editTitle = byId('edit-media-title-input');
  const editTitleError = byId('edit-media-title-error');
  const editDrop = byId('edit-media-dropzone');
  const editFileInput = byId('edit-media-file-input');
  const editNew = byId('edit-media-new-file');
  const editNewText = byId('edit-media-new-file-text');
  const editKeepBtn = byId('edit-media-keep-btn');
  const editSiteNote = byId('edit-media-site-note');
  const editResetBtn = byId('edit-media-reset-btn');
  const editError = byId('edit-media-error');
  const editProgress = byId('edit-media-progress');
  const editSaveBtn = byId('edit-media-save-btn');
  const editDeleteBtn = byId('edit-media-delete-btn');

  const MAX_BYTES = 500 * 1024 * 1024;
  const THUMB_PX = 640;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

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
  const kindOf = f => (/^image\//.test(f.type) ? 'image' : /^video\//.test(f.type) ? 'video' : '');
  const kindName = k => (k === 'video' ? 'Video' : 'Photo');
  // Why a chosen file can't be used ('' when it can)
  const fileProblem = file => {
    if (!kindOf(file)) return 'Not a photo or video';
    if (file.size > MAX_BYTES) return `Too large (${fmtBytes(file.size)}); the limit is 500 MB`;
    if (file.size === 0) return 'The file is empty';
    if (kindOf(file) === 'video' && document.createElement('video').canPlayType(file.type) === '') return 'This browser can’t play this video format. Use MP4 (H.264) or WebM';
    return '';
  };
  const spaceProblem = async bytes => {
    try {
      const est = await navigator.storage?.estimate?.();
      if (est && est.quota - est.usage < bytes * 1.1) return `Not enough space in this browser: ${fmtBytes(bytes)} needed, ${fmtBytes(est.quota - est.usage)} free.`;
      navigator.storage?.persist?.();
    } catch { /* estimate not available: try anyway */ }
    return '';
  };

  /* ---------- Browser storage (IndexedDB) ---------- */
  const DB_NAME = 'portfolio-media';
  const STORE = 'items';     // files added with "Add media"
  const EDITS = 'edits';     // this browser's changes to published items: { id, title?, hidden?, blob?… }
  let dbPromise = null;
  const db = () => {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) { reject(new Error('IndexedDB is not available')); return; }
        const req = indexedDB.open(DB_NAME, 2);
        req.onupgradeneeded = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' });
          if (!d.objectStoreNames.contains(EDITS)) d.createObjectStore(EDITS, { keyPath: 'id' });
        };
        req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); resolve(req.result); };
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  };
  const run = async (mode, fn, store = STORE) => {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => resolve(req?.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Saving was stopped'));
    });
  };

  /* ---------- The list of items ---------- */
  let siteBase = [];         // published items, exactly as in js/media-items.js
  let edits = new Map();     // published item id -> this browser's changes
  let items = [];            // what is shown: published first, then added ones
  let filter = 'all';
  const visible = () => items.filter(it => filter === 'all' || it.type === filter);
  const fileFields = r => ({ type: r.type, name: r.name, mime: r.mime, size: r.size, width: r.width, height: r.height, duration: r.duration });
  const freeUrls = it => {
    if (!it?.local) return;
    URL.revokeObjectURL(it.src);
    if (it.thumb) URL.revokeObjectURL(it.thumb);
  };

  const publishedItems = () => {
    const used = new Set();
    return (Array.isArray(window.SITE_MEDIA) ? window.SITE_MEDIA : [])
      .filter(m => m && (m.type === 'image' || m.type === 'video') && typeof m.src === 'string' && m.src)
      .map(m => {
        let id = slug(m.src.split('/').pop());
        for (let n = 2; used.has(id); n++) id = `${slug(m.src.split('/').pop())}-${n}`;
        used.add(id);
        return { id, source: 'site', local: false, edited: false, type: m.type, title: m.title || fileNameOf(m), src: m.src,
                 thumb: m.thumb || (m.type === 'image' ? m.src : ''), width: m.width, height: m.height, duration: m.duration,
                 size: m.size, name: fileNameOf(m), mime: '' };
      });
  };
  // A published item with this browser's changes applied (null when deleted here)
  const withEdits = base => {
    const e = edits.get(base.id);
    if (!e) return { ...base };
    if (e.hidden) return null;
    const it = { ...base, edited: true };
    if (e.title) it.title = e.title;
    if (e.blob) {
      Object.assign(it, fileFields(e), { blob: e.blob, local: true, src: URL.createObjectURL(e.blob),
                                          thumb: e.thumbBlob ? URL.createObjectURL(e.thumbBlob) : '' });
    }
    return it;
  };
  const hiddenSite = () => siteBase.filter(b => edits.get(b.id)?.hidden);

  const loadEdits = async () => {
    try { edits = new Map(((await run('readonly', s => s.getAll(), EDITS)) || []).map(r => [r.id, r])); }
    catch { edits = new Map(); }
  };
  const browserItems = async () => {
    try {
      const rows = (await run('readonly', s => s.getAll())) || [];
      return rows.sort((a, b) => a.added - b.added).map(r => ({
        ...r, source: 'browser', local: true,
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
  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    playBig: '<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true"><path d="M8.5 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>',
    volume: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5m0-5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    speed: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3.2 2.4"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/></svg>',
    pip: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.1"/><rect x="12" y="12" width="7" height="5" rx="1" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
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
      const thumbBox = document.createElement('span');
      thumbBox.className = 'mthumb';
      if (it.thumb) {
        const img = document.createElement('img');
        img.src = it.thumb;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        thumbBox.append(img);
      } else if (it.type === 'video') {
        const v = document.createElement('video');
        v.src = `${it.src}#t=0.5`;
        v.muted = true;
        v.preload = 'metadata';
        v.setAttribute('playsinline', '');
        v.tabIndex = -1;
        thumbBox.append(v);
      }
      if (it.type === 'video') {
        const play = document.createElement('span');
        play.className = 'mplay';
        play.innerHTML = ICON.play;
        thumbBox.append(play);
      }
      const badge = [quality(it), it.type === 'video' ? fmtTime(it.duration) : ''].filter(Boolean).join(' · ');
      if (badge) {
        const b = document.createElement('span');
        b.className = 'mbadge';
        b.textContent = badge;
        thumbBox.append(b);
      }
      const cap = document.createElement('span');
      cap.className = 'mcap';
      const t = document.createElement('b');
      t.textContent = it.title;
      const meta = document.createElement('span');
      meta.textContent = [kindName(it.type), fmtBytes(it.size),
        it.source === 'browser' ? 'Added in this browser' : it.edited ? 'Changed in this browser' : ''].filter(Boolean).join(' · ');
      cap.append(t, meta);
      btn.append(thumbBox, cap);
      btn.addEventListener('click', () => openViewer(it.id));
      li.append(btn);
      return li;
    }));
    grid.setAttribute('aria-busy', 'false');
    grid.dataset.count = String(list.length);
    empty.hidden = list.length > 0;
    empty.textContent = items.length ? `No ${filter === 'video' ? 'videos' : 'photos'} yet.` : 'Nothing here yet. Use Add media to add photos and videos.';
    const h = hiddenSite().length;
    hiddenLine.hidden = h === 0;
    hiddenCountText.textContent = h === 1 ? '1 item of the site is deleted in this browser.' : `${h} items of the site are deleted in this browser.`;
  };
  const setFilter = f => {
    filter = f;
    filterBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filter === f)));
  };
  filterBtns.forEach(b => b.addEventListener('click', () => { setFilter(b.dataset.filter); render(); }));

  restoreBtn.addEventListener('click', async () => {
    const ids = hiddenSite().map(b => b.id);
    try { for (const id of ids) await run('readwrite', s => s.delete(id), EDITS); }
    catch { hiddenCountText.textContent = 'Couldn’t bring them back. Try again.'; return; }
    ids.forEach(id => edits.delete(id));
    const added = items.filter(i => i.source === 'browser');
    items.filter(i => i.source === 'site').forEach(freeUrls);
    items = siteBase.map(withEdits).filter(Boolean).concat(added);
    setFilter('all');
    render();
    byId(`media-${ids[0]}-card`)?.focus();
  });

  /* ---------- Viewer ---------- */
  let view = [];     // the items being browsed (the filtered list when the viewer opened)
  let index = 0;
  let opener = null;
  let P = null;      // the current video player (null for photos)
  const fileCache = new Map();   // id -> File, for sharing the real file

  const currentVideo = () => frame.querySelector('video');
  const setStatus = t => { vStatus.textContent = t; };
  const menuOpen = () => !!P && !P.menu.hidden;
  const closeMenu = refocus => P?.closeMenu(refocus);

  const updateMeta = it => {
    vMeta.textContent = [`${index + 1} of ${view.length}`, it.width && it.height ? `${it.width} × ${it.height}` : '', quality(it).includes('×') ? '' : quality(it),
                         it.type === 'video' ? fmtTime(it.duration) : '', fmtBytes(it.size)].filter(Boolean).join(' · ');
  };

  const buildImage = it => {
    const el = document.createElement('img');
    el.src = it.src;
    el.alt = it.title;
    el.decoding = 'async';
    el.id = 'media-image';
    el.dataset.testid = 'media-image';
    el.draggable = false;
    el.addEventListener('load', () => {
      if (!it.width && el.naturalWidth) { it.width = el.naturalWidth; it.height = el.naturalHeight; updateMeta(it); }
    }, { once: true });
    return el;
  };

  /* The video player: the site's own controls, so swipes and taps outside the menu work the same on every phone */
  const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  const speedName = r => (r === 1 ? 'Normal' : `${r}×`);
  const togglePlay = v => { if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };

  const buildPlayer = it => {
    const wrap = document.createElement('div');
    wrap.className = 'vplayer';
    wrap.id = 'media-player';
    wrap.dataset.testid = 'media-player';
    wrap.dataset.state = 'paused';
    wrap.innerHTML = `
      <video id="media-video" data-testid="media-video" playsinline preload="metadata"></video>
      <span class="vspin" aria-hidden="true"></span>
      <button type="button" class="vbigplay" id="media-big-play-btn" data-testid="media-big-play-btn" aria-label="Play">${ICON.playBig}</button>
      <div class="vctl" id="media-controls" data-testid="media-controls">
        <input type="range" class="vseek" id="media-seek-input" data-testid="media-seek-input" min="0" max="1000" step="1" value="0" aria-label="Seek">
        <div class="vctlrow">
          <button type="button" class="vcbtn" id="media-play-btn" data-testid="media-play-btn" aria-label="Play">${ICON.play}</button>
          <button type="button" class="vcbtn" id="media-mute-btn" data-testid="media-mute-btn" aria-label="Mute">${ICON.volume}</button>
          <span class="vtime" id="media-time-text" data-testid="media-time-text">0:00 / 0:00</span>
          <span class="vgap"></span>
          <button type="button" class="vcbtn" id="media-more-btn" data-testid="media-more-btn" aria-label="More options"
                  aria-haspopup="menu" aria-expanded="false" aria-controls="media-more-menu">${ICON.more}</button>
        </div>
      </div>
      <div class="vmenu" id="media-more-menu" data-testid="media-more-menu" role="menu" aria-label="More options" hidden></div>`;
    const $ = s => wrap.querySelector(s);
    const v = $('video');
    const bigBtn = $('.vbigplay');
    const playBtn = $('#media-play-btn');
    const muteBtn = $('#media-mute-btn');
    const seek = $('.vseek');
    const time = $('.vtime');
    const moreBtn = $('#media-more-btn');
    const menu = $('.vmenu');
    v.src = it.src;
    if (it.thumb) v.poster = it.thumb;

    let seeking = false;
    let idleTimer = 0;
    const dur = () => (isFinite(v.duration) && v.duration > 0 ? v.duration : it.duration || 0);
    const paint = () => {
      const d = dur(), t = v.currentTime || 0;
      if (!seeking) seek.value = String(d ? Math.round((t / d) * 1000) : 0);
      seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
      const label = `${fmtTime(t) || '0:00'} / ${fmtTime(d) || '0:00'}`;
      time.textContent = label;
      seek.setAttribute('aria-valuetext', label.replace(' / ', ' of '));
    };
    // Controls fade out while playing and come back on any touch or mouse move
    const wake = () => {
      wrap.classList.remove('idle');
      clearTimeout(idleTimer);
      if (!v.paused && !seeking && menu.hidden) {
        idleTimer = setTimeout(() => {
          const keyboardInside = wrap.querySelector('.vctl').contains(document.activeElement) && document.activeElement.matches(':focus-visible');
          if (!v.paused && !seeking && menu.hidden && !keyboardInside) wrap.classList.add('idle');
        }, 2600);
      }
    };
    const setState = () => {
      const s = v.ended ? 'ended' : v.paused ? 'paused' : 'playing';
      wrap.dataset.state = s;
      playBtn.innerHTML = s === 'playing' ? ICON.pause : ICON.play;
      playBtn.setAttribute('aria-label', s === 'playing' ? 'Pause' : 'Play');
      bigBtn.setAttribute('aria-label', s === 'ended' ? 'Play again' : 'Play');
      wake();
    };
    const setLoading = on => { wrap.dataset.loading = String(on); };
    v.addEventListener('play', setState);
    v.addEventListener('pause', setState);
    v.addEventListener('ended', setState);
    v.addEventListener('timeupdate', paint);
    v.addEventListener('durationchange', paint);
    v.addEventListener('loadedmetadata', () => {
      if (!it.width && v.videoWidth) { it.width = v.videoWidth; it.height = v.videoHeight; it.duration = v.duration; updateMeta(it); }
      paint();
    });
    v.addEventListener('waiting', () => setLoading(true));
    ['playing', 'canplay', 'pause', 'seeked'].forEach(ev => v.addEventListener(ev, () => setLoading(false)));
    v.addEventListener('volumechange', () => {
      const off = v.muted || v.volume === 0;
      muteBtn.innerHTML = off ? ICON.muted : ICON.volume;
      muteBtn.setAttribute('aria-label', off ? 'Unmute' : 'Mute');
    });
    v.addEventListener('error', () => setStatus('This video can’t be played in this browser. Download it to watch it.'));
    v.addEventListener('enterpictureinpicture', onEnterPip);
    v.addEventListener('leavepictureinpicture', onLeavePip);

    bigBtn.addEventListener('click', () => togglePlay(v));
    playBtn.addEventListener('click', () => togglePlay(v));
    muteBtn.addEventListener('click', () => { v.muted = !v.muted; wake(); });
    seek.addEventListener('pointerdown', () => { seeking = true; wake(); });
    seek.addEventListener('input', () => {
      seeking = true;
      const d = dur();
      if (d) v.currentTime = (Number(seek.value) / 1000) * d;
      seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
      time.textContent = `${fmtTime((Number(seek.value) / 1000) * d) || '0:00'} / ${fmtTime(d) || '0:00'}`;
    });
    const endSeek = () => { if (seeking) { seeking = false; wake(); } };
    seek.addEventListener('change', endSeek);
    seek.addEventListener('pointerup', endSeek);
    seek.addEventListener('blur', endSeek);
    // Arrow keys on the bar jump 5 seconds (the bar has 1000 tiny steps)
    seek.addEventListener('keydown', e => {
      const d = dur();
      if (!d) return;
      const jump = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
      if (jump) { e.preventDefault(); v.currentTime = Math.min(d, Math.max(0, v.currentTime + jump)); }
      else if (e.key === 'Home') { e.preventDefault(); v.currentTime = 0; }
      else if (e.key === 'End') { e.preventDefault(); v.currentTime = d; }
      paint();
      wake();
    });
    wrap.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') wake(); });
    wrap.addEventListener('focusin', wake);

    /* ⋮ menu: Download, Playback speed, Mini player. Closes on a tap anywhere outside it, Esc, or a choice. */
    const menuItem = (tag, testid, icon, label, value, role = 'menuitem') => {
      const el = document.createElement(tag);
      if (tag === 'button') el.type = 'button';
      el.className = 'vmitem';
      el.setAttribute('role', role);
      el.dataset.testid = testid;
      el.tabIndex = -1;
      el.innerHTML = `<span class="vmicon">${icon}</span>`;
      const t = document.createElement('span');
      t.className = 'vmlabel';
      t.textContent = label;
      el.append(t);
      if (value) {
        const s = document.createElement('span');
        s.className = 'vmval';
        s.textContent = value;
        el.append(s);
      }
      return el;
    };
    const focusFirst = () => menu.querySelector('[role^="menuitem"]')?.focus({ preventScroll: true });
    const fillMenu = mode => {
      menu.dataset.mode = mode;
      menu.replaceChildren();
      if (mode === 'speed') {
        const back = menuItem('button', 'media-menu-back-btn', ICON.back, 'Playback speed');
        back.classList.add('vmhead');
        back.addEventListener('click', () => { fillMenu('main'); menu.querySelector('[data-testid="media-menu-speed-btn"]')?.focus({ preventScroll: true }); });
        menu.append(back);
        for (const r of SPEEDS) {
          const on = v.playbackRate === r;
          const opt = menuItem('button', 'media-speed-option', on ? ICON.check : '', speedName(r), '', 'menuitemradio');
          opt.dataset.speed = String(r);
          opt.setAttribute('aria-checked', String(on));
          opt.addEventListener('click', () => { v.playbackRate = r; closeMenuHere(true); });
          menu.append(opt);
        }
        return;
      }
      const dl = menuItem('a', 'media-menu-download-link', ICON.download, 'Download');
      dl.href = it.src;
      dl.download = fileNameOf(it);
      dl.addEventListener('click', () => closeMenuHere(false));
      const sp = menuItem('button', 'media-menu-speed-btn', ICON.speed, 'Playback speed', speedName(v.playbackRate));
      sp.addEventListener('click', () => { fillMenu('speed'); (menu.querySelector('[aria-checked="true"]') || menu.querySelector('.vmitem'))?.focus({ preventScroll: true }); });
      menu.append(dl, sp);
      if (document.pictureInPictureEnabled && !v.disablePictureInPicture) {
        const pip = menuItem('button', 'media-menu-pip-btn', ICON.pip, 'Mini player');
        pip.addEventListener('click', () => { closeMenuHere(false); startPip(); });
        menu.append(pip);
      }
    };
    const openMenuHere = () => {
      fillMenu('main');
      menu.hidden = false;
      moreBtn.setAttribute('aria-expanded', 'true');
      wake();
      focusFirst();
    };
    const closeMenuHere = refocus => {
      if (menu.hidden) return;
      const focusWasInside = menu.contains(document.activeElement);
      menu.hidden = true;
      moreBtn.setAttribute('aria-expanded', 'false');
      if (refocus || focusWasInside) moreBtn.focus({ preventScroll: true });
      wake();
    };
    moreBtn.addEventListener('click', () => (menu.hidden ? openMenuHere() : closeMenuHere(false)));
    menu.addEventListener('keydown', e => {
      const list = [...menu.querySelectorAll('[role^="menuitem"]')];
      const at = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(at + 1) % list.length]?.focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(at - 1 + list.length) % list.length]?.focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0]?.focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1]?.focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenuHere(true); }
      else if (e.key === 'Tab') closeMenuHere(false);
    });

    paint();
    P = { v, wrap, menu, wake, toggle: () => togglePlay(v), closeMenu: closeMenuHere };
    return wrap;
  };

  const show = (i, dir = 0) => {
    if (!view.length) return;
    index = (i + view.length) % view.length;
    const it = view[index];
    currentVideo()?.pause();
    P = null;
    closeShare();
    resetDelete();
    viewer.dataset.media = it.id;
    viewer.dataset.type = it.type;
    vTitle.textContent = it.title;
    updateMeta(it);
    frame.style.transition = '';
    frame.style.transform = '';
    frame.replaceChildren(it.type === 'video' ? buildPlayer(it) : buildImage(it));
    // Slide in from the side it came from
    if (dir && !reduceMotion?.matches && frame.animate) {
      frame.animate([{ transform: `translateX(${dir * 56}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
                    { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
    dlLink.href = it.src;
    dlLink.download = fileNameOf(it);
    dlLink.setAttribute('aria-label', `Download ${it.title} in full quality`);
    pipBtn.hidden = !(it.type === 'video' && document.pictureInPictureEnabled);
    fsBtn.hidden = !(document.fullscreenEnabled || it.type === 'video');
    editBtn.setAttribute('aria-label', `Edit ${it.title}`);
    prevBtn.hidden = nextBtn.hidden = view.length < 2;
    setStatus('');
    all('button', strip).forEach((b, n) => {
      if (n === index) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
      else b.removeAttribute('aria-current');
    });
    // Keep the real file ready, so Share can send the photo or video itself (not only a link)
    if (it.local && it.blob) fileCache.set(it.id, new File([it.blob], fileNameOf(it), { type: it.mime || it.blob.type }));
    else if (it.type === 'image' && !fileCache.has(it.id) && (!it.size || it.size < 40 * 1024 * 1024)) {
      fetch(it.src).then(r => (r.ok ? r.blob() : null)).then(b => {
        if (b) fileCache.set(it.id, new File([b], fileNameOf(it), { type: b.type || 'image/jpeg' }));
      }).catch(() => { /* share the link instead */ });
    }
    if (it.source === 'site' && !it.local) history.replaceState(null, '', `#media-${it.id}`);
    else if (location.hash.startsWith('#media-')) history.replaceState(null, '', `${pageUrl()}#media`);
  };
  const go = dir => show(index + dir, dir);

  const buildStrip = () => {
    strip.replaceChildren(...view.map((it, n) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = 'media-strip-btn';
      b.dataset.media = it.id;
      b.setAttribute('aria-label', `${n + 1}: ${it.title}`);
      if (it.thumb) { const img = document.createElement('img'); img.src = it.thumb; img.alt = ''; img.loading = 'lazy'; img.draggable = false; b.append(img); }
      else { const s = document.createElement('span'); s.textContent = it.type === 'video' ? '▶' : String(n + 1); b.append(s); }
      if (it.type === 'video') b.classList.add('isvideo');
      b.addEventListener('click', () => show(n, n === index ? 0 : n > index ? 1 : -1));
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
    if (location.hash.startsWith('#media-')) history.replaceState(null, '', `${pageUrl()}#media`);
    viewer.dataset.media = '';
    P = null;
    frame.replaceChildren();
    (opener?.isConnected ? opener : addBtn).focus({ preventScroll: true });
  });
  // Esc first closes an open menu or share list, then the viewer
  viewer.addEventListener('cancel', e => {
    if (menuOpen()) { e.preventDefault(); closeMenu(true); }
    else if (!sharePanel.hidden) { e.preventDefault(); closeShare(); shareBtn.focus(); }
  });
  byId('media-viewer-close-btn').addEventListener('click', closeViewer);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  // Keys: ← → move; Space or K play/pause; M mute; F full screen (while the viewer is the top window)
  document.addEventListener('keydown', e => {
    if (!viewer.open || editDialog.open || addDialog.open || e.defaultPrevented) return;
    if (e.target.closest?.('input, textarea, .vshare, .vmenu') || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = !!e.target.closest('button, a');
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (P && (e.key === 'k' || e.key === 'K' || (e.key === ' ' && !onButton))) { e.preventDefault(); P.toggle(); P.wake(); }
    else if (P && (e.key === 'm' || e.key === 'M')) { P.v.muted = !P.v.muted; P.wake(); }
    else if ((e.key === 'f' || e.key === 'F') && !fsBtn.hidden) fsBtn.click();
  });

  // A tap anywhere outside an open menu or share list closes it, and that tap does nothing else
  let swallowTap = false;
  document.addEventListener('pointerdown', e => {
    swallowTap = false;
    if (menuOpen() && !e.target.closest('.vmenu, #media-more-btn')) { closeMenu(false); swallowTap = true; }
    if (!sharePanel.hidden && !e.target.closest('#media-share-panel, #media-share-btn')) {
      closeShare();
      if (stage.contains(e.target)) swallowTap = true;
    }
  }, true);

  /* Swipe: the photo or video follows the finger (or mouse); let go past a short distance to move */
  let drag = null;
  const NO_DRAG = 'button, input, a, .vmenu';
  stage.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest(NO_DRAG)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false, horizontal: false };
    try { stage.setPointerCapture(e.pointerId); } catch { /* not needed */ }
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 10) { drag.moved = true; drag.horizontal = Math.abs(dx) > Math.abs(dy); }
    if (drag.moved && drag.horizontal && view.length > 1) {
      frame.style.transition = 'none';
      frame.style.transform = `translateX(${dx}px)`;
      frame.style.opacity = String(Math.max(0.4, 1 - Math.abs(dx) / (stage.clientWidth * 1.4)));
    }
  });
  const snapBack = () => {
    frame.style.transition = 'transform .2s ease, opacity .2s ease';
    frame.style.transform = '';
    frame.style.opacity = '';
  };
  const endDrag = (e, cancelled) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    const dx = e.clientX - d.x;
    if (cancelled) { snapBack(); return; }
    if (!d.moved) { snapBack(); onTap(e); return; }
    const speed = Math.abs(dx) / Math.max(1, performance.now() - d.t);   // px per ms
    const far = Math.abs(dx) > Math.min(90, stage.clientWidth * 0.2);
    if (d.horizontal && view.length > 1 && (far || (speed > 0.45 && Math.abs(dx) > 30))) {
      frame.style.opacity = '';
      go(dx < 0 ? 1 : -1);
    } else snapBack();
  };
  stage.addEventListener('pointerup', e => endDrag(e, false));
  stage.addEventListener('pointercancel', e => endDrag(e, true));
  // A tap on a video plays or pauses it. On a phone, when the controls are hidden, the first tap only shows them.
  const onTap = e => {
    if (swallowTap) { swallowTap = false; return; }
    if (!P || !P.wrap.isConnected) return;
    if (e.pointerType !== 'mouse' && P.wrap.classList.contains('idle')) { P.wake(); return; }
    P.toggle();
  };
  // Scroll forward and backward with the mouse wheel or trackpad
  let wheelAt = 0;
  stage.addEventListener('wheel', e => {
    if (view.length < 2 || e.target.closest('.vmenu')) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const now = Date.now();
    if (Math.abs(d) < 12 || now - wheelAt < 450) return;
    wheelAt = now;
    go(d > 0 ? 1 : -1);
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
  const startPip = async () => {
    const v = currentVideo();
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else { if (v.paused) await v.play().catch(() => {}); await v.requestPictureInPicture(); }
    } catch { setStatus('The mini player isn’t available for this video in this browser.'); }
  };
  pipBtn.addEventListener('click', startPip);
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
  function closeShare() { sharePanel.hidden = true; shareBtn.setAttribute('aria-expanded', 'false'); }
  // Only published, unchanged items have a web link: anything else exists in this browser only
  const linkFor = it => (it.source === 'site' && !it.local ? `${pageUrl()}#media-${it.id}` : '');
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
    closeMenu(false);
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

  /* ---------- Delete (every item): press twice ---------- */
  const deleteItem = async it => {
    try {
      if (it.source === 'browser') await run('readwrite', s => s.delete(it.id));
      else {
        const row = { id: it.id, hidden: true };
        await run('readwrite', s => s.put(row), EDITS);
        edits.set(it.id, row);
      }
    } catch {
      setStatus('Couldn’t delete it. Try again.');
      return;
    }
    freeUrls(it);
    fileCache.delete(it.id);
    items = items.filter(x => x !== it);
    view = view.filter(x => x !== it);
    render();
    if (viewer.open) {
      if (!view.length) closeViewer();
      else { buildStrip(); show(Math.min(index, view.length - 1)); }
    }
    setStatus(it.source === 'site'
      ? `Deleted “${it.title}” from this browser. It’s part of the site, so other visitors still see it.`
      : `Deleted “${it.title}”.`);
  };
  let deleteTimer = 0;
  function resetDelete() {
    clearTimeout(deleteTimer);
    deleteBtn.dataset.state = 'idle';
    deleteBtn.querySelector('span').textContent = 'Delete';
  }
  deleteBtn.addEventListener('click', () => {
    const it = view[index];
    if (!it) return;
    if (deleteBtn.dataset.state !== 'confirm') {
      deleteBtn.dataset.state = 'confirm';
      deleteBtn.querySelector('span').textContent = 'Press again to delete';
      setStatus(it.source === 'site'
        ? `Press Delete again to delete “${it.title}” from this browser.`
        : `Press Delete again to delete “${it.title}”.`);
      clearTimeout(deleteTimer);
      deleteTimer = setTimeout(() => { resetDelete(); setStatus(''); }, 5000);
      return;
    }
    resetDelete();
    deleteItem(it);
  });

  /* ---------- Edit: title, the file itself, delete, add more ---------- */
  let editing = null;      // the item being edited
  let editPick = null;     // { file, error } when a new file was chosen
  let editDeleteTimer = 0;
  const describe = file => (kindOf(file) === 'image' ? describeImage(file) : describeVideo(file));
  const titleProblem = () => (editTitle.value.trim() ? '' : 'Enter a title.');
  const updateEditSave = () => {
    if (!editing) return;
    const changed = editTitle.value.trim() !== editing.title || (editPick && !editPick.error);
    editSaveBtn.disabled = !changed || !!titleProblem() || !!editPick?.error;
  };
  const showTitleProblem = () => {
    const p = titleProblem();
    editTitleError.textContent = p;
    editTitle.setAttribute('aria-invalid', String(!!p));
  };
  const resetEditDelete = () => {
    clearTimeout(editDeleteTimer);
    editDeleteBtn.dataset.state = 'idle';
    editDeleteBtn.textContent = 'Delete';
  };
  const fillCurrent = it => {
    editThumb.replaceChildren();
    if (it.thumb) {
      const img = document.createElement('img');
      img.src = it.thumb;
      img.alt = '';
      editThumb.append(img);
    } else editThumb.textContent = it.type === 'video' ? '▶' : '';
    editName.textContent = fileNameOf(it);
    editMeta.textContent = [kindName(it.type), it.width && it.height ? `${it.width} × ${it.height}` : '',
                            it.type === 'video' ? fmtTime(it.duration) : '', fmtBytes(it.size)].filter(Boolean).join(' · ');
  };
  const showEditPick = () => {
    editNew.hidden = !editPick;
    if (!editPick) return;
    const f = editPick.file;
    editNew.dataset.state = editPick.error ? 'error' : 'ok';
    editNewText.textContent = editPick.error
      ? `${f.name}: ${editPick.error}`
      : `New file: ${f.name} · ${kindName(kindOf(f))} · ${fmtBytes(f.size)}`;
  };
  const openEdit = () => {
    const it = view[index];
    if (!it) return;
    editing = it;
    editPick = null;
    editForm.reset();
    editTitle.value = it.title;
    editTitleError.textContent = '';
    editTitle.setAttribute('aria-invalid', 'false');
    editError.textContent = '';
    editProgress.hidden = true;
    editProgress.firstElementChild.style.width = '0';
    fillCurrent(it);
    showEditPick();
    editSiteNote.hidden = it.source !== 'site';
    editResetBtn.hidden = !it.edited;
    resetEditDelete();
    resetDelete();
    closeMenu(false);
    closeShare();
    updateEditSave();
    editDialog.showModal();
    editTitle.focus();
    editTitle.select();
  };
  editBtn.addEventListener('click', openEdit);
  editTitle.addEventListener('input', () => { showTitleProblem(); updateEditSave(); });
  const pickEditFile = f => {
    if (!f) return;
    editPick = { file: f, error: fileProblem(f) };
    editError.textContent = '';
    showEditPick();
    updateEditSave();
  };
  editFileInput.addEventListener('change', () => pickEditFile(editFileInput.files[0]));
  ['dragenter', 'dragover'].forEach(ev => editDrop.addEventListener(ev, e => { e.preventDefault(); editDrop.dataset.state = 'over'; }));
  ['dragleave', 'drop'].forEach(ev => editDrop.addEventListener(ev, () => { editDrop.dataset.state = 'idle'; }));
  editDrop.addEventListener('drop', e => { e.preventDefault(); pickEditFile(e.dataTransfer?.files?.[0]); });
  editKeepBtn.addEventListener('click', () => {
    editPick = null;
    editFileInput.value = '';
    showEditPick();
    updateEditSave();
    editFileInput.focus();
  });
  [byId('edit-media-close-btn'), byId('edit-media-cancel-btn')].forEach(b => b.addEventListener('click', () => editDialog.close()));
  editDialog.addEventListener('click', e => { if (e.target === editDialog) editDialog.close(); });
  editDialog.addEventListener('close', () => { resetEditDelete(); editing = null; editPick = null; });

  editForm.addEventListener('submit', async e => {
    e.preventDefault();
    const it = editing;
    if (!it) return;
    showTitleProblem();
    if (titleProblem()) { editTitle.focus(); return; }
    if (editSaveBtn.disabled) return;
    const title = editTitle.value.trim();
    const pick = editPick && !editPick.error ? editPick.file : null;
    editSaveBtn.disabled = true;
    const bar = editProgress.firstElementChild;
    let info = null;
    try {
      if (pick) {
        const space = await spaceProblem(pick.size);
        if (space) throw new Error(space);
        editProgress.hidden = false;
        bar.style.width = '35%';
        editError.textContent = `Saving ${pick.name}…`;
        info = { ...(await describe(pick)), type: kindOf(pick), name: pick.name, mime: pick.type, size: pick.size, blob: pick };
        bar.style.width = '80%';
      }
      if (it.source === 'browser') {
        const row = await run('readonly', s => s.get(it.id));
        if (!row) throw new Error('This item isn’t in this browser any more.');
        Object.assign(row, { title }, info || {});
        await run('readwrite', s => s.put(row));
      } else {
        const base = siteBase.find(b => b.id === it.id);
        const row = { ...(edits.get(it.id) || {}), id: it.id };
        delete row.hidden;
        if (title !== base.title) row.title = title; else delete row.title;
        if (info) Object.assign(row, info);
        if (!row.title && !row.blob) { await run('readwrite', s => s.delete(it.id), EDITS); edits.delete(it.id); }
        else { await run('readwrite', s => s.put(row), EDITS); edits.set(it.id, row); }
      }
    } catch (err) {
      editError.textContent = err?.name === 'QuotaExceededError' ? 'Not enough space in this browser.' : (err?.message || 'Couldn’t save the changes.');
      editProgress.hidden = true;
      updateEditSave();
      return;
    }
    bar.style.width = '100%';
    // Update the item where it is, so the grid, strip and viewer all show the change
    it.title = title;
    if (info) {
      freeUrls(it);
      Object.assign(it, fileFields(info), { blob: info.blob, local: true, src: URL.createObjectURL(info.blob),
                                            thumb: info.thumbBlob ? URL.createObjectURL(info.thumbBlob) : '' });
      fileCache.delete(it.id);
    }
    if (it.source === 'site') it.edited = edits.has(it.id);
    editDialog.close();
    render();
    buildStrip();
    show(index);
    setStatus(`Saved changes to “${title}”.`);
    editBtn.focus({ preventScroll: true });
  });

  // Published items: drop this browser's changes and show the original again
  editResetBtn.addEventListener('click', async () => {
    const it = editing;
    if (!it || it.source !== 'site') return;
    try { await run('readwrite', s => s.delete(it.id), EDITS); }
    catch { editError.textContent = 'Couldn’t restore it. Try again.'; return; }
    edits.delete(it.id);
    freeUrls(it);
    fileCache.delete(it.id);
    const fresh = { ...siteBase.find(b => b.id === it.id) };
    for (const k of Object.keys(it)) delete it[k];
    Object.assign(it, fresh);
    editDialog.close();
    render();
    buildStrip();
    show(index);
    setStatus(`Restored the original “${it.title}”.`);
  });

  editDeleteBtn.addEventListener('click', () => {
    const it = editing;
    if (!it) return;
    if (editDeleteBtn.dataset.state !== 'confirm') {
      editDeleteBtn.dataset.state = 'confirm';
      editDeleteBtn.textContent = 'Press again to delete';
      editError.textContent = it.source === 'site'
        ? 'This deletes it from this browser only. Press again to delete.'
        : 'This can’t be undone. Press again to delete.';
      clearTimeout(editDeleteTimer);
      editDeleteTimer = setTimeout(() => { resetEditDelete(); editError.textContent = ''; }, 5000);
      return;
    }
    editDialog.close();
    deleteItem(it);
  });

  byId('edit-media-add-btn').addEventListener('click', () => {
    editDialog.close();
    closeViewer();
    openAdd();
  });

  /* ---------- Add media ---------- */
  let picked = [];
  const showPicked = () => {
    fileList.replaceChildren(...picked.map(p => {
      const li = document.createElement('li');
      li.dataset.testid = 'add-media-file-item';
      li.dataset.state = p.error ? 'error' : 'ok';
      const n = document.createElement('b');
      n.textContent = p.file.name;
      const m = document.createElement('span');
      m.textContent = p.error || `${kindName(kindOf(p.file))} · ${fmtBytes(p.file.size)}`;
      li.append(n, m);
      return li;
    }));
    const okCount = picked.filter(p => !p.error).length;
    saveBtn.disabled = okCount === 0;
    saveBtn.textContent = okCount > 1 ? `Add ${okCount} files` : 'Add media';
    titleField.hidden = okCount !== 1;
  };
  const pick = files => {
    picked = [...files].map(file => ({ file, error: fileProblem(file) }));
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
  async function describeImage(file) {
    let bmp;
    try { bmp = await createImageBitmap(file); } catch { throw new Error('This browser can’t open this image'); }
    const out = { width: bmp.width, height: bmp.height, thumbBlob: await canvasThumb(bmp, bmp.width, bmp.height) };
    bmp.close?.();
    return out;
  }
  function describeVideo(file) {
    return new Promise((resolve, reject) => {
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
  }

  function openAdd() {
    addForm.reset();
    picked = [];
    showPicked();
    addError.textContent = '';
    progress.hidden = true;
    if (typeof addDialog.showModal === 'function') addDialog.showModal(); else addDialog.setAttribute('open', '');
    fileInput.focus();
  }
  addBtn.addEventListener('click', openAdd);
  [byId('add-media-close-btn'), byId('add-media-cancel-btn')].forEach(b => b.addEventListener('click', () => addDialog.close()));
  addDialog.addEventListener('click', e => { if (e.target === addDialog) addDialog.close(); });
  addDialog.addEventListener('close', () => { if (!addDialog.dataset.added) addBtn.focus({ preventScroll: true }); delete addDialog.dataset.added; });

  addForm.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = picked.filter(p => !p.error);
    if (!ok.length) { addError.textContent = 'Choose at least one photo or video.'; return; }
    const space = await spaceProblem(ok.reduce((n, p) => n + p.file.size, 0));
    if (space) { addError.textContent = space; return; }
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
        const info = await describe(file);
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
        added.push({ ...row, source: 'browser', local: true, src: URL.createObjectURL(file), thumb: row.thumbBlob ? URL.createObjectURL(row.thumbBlob) : '' });
      } catch (err) {
        ok[n].error = err?.name === 'QuotaExceededError' ? 'Not enough space in this browser' : (err?.message || 'Couldn’t save this file');
      }
    }
    bar.style.width = '100%';
    items = items.concat(added);
    setFilter('all');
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
    siteBase = publishedItems();
    await loadEdits();
    items = siteBase.map(withEdits).filter(Boolean);
    render();
    items = items.concat(await browserItems());
    render();
    openFromHash();
  })();
  window.addEventListener('hashchange', openFromHash);
}
