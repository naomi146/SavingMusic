{
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const I = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.2v11.6a.9.9 0 0 0 1.4.75L12 13.5v4.3a.9.9 0 0 0 1.4.75l8.4-5.8a.9.9 0 0 0 0-1.5l-8.4-5.8A.9.9 0 0 0 12 6.2v4.3L4.4 5.45A.9.9 0 0 0 3 6.2z"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6.2v11.6a.9.9 0 0 1-1.4.75L12 13.5v4.3a.9.9 0 0 1-1.4.75l-8.4-5.8a.9.9 0 0 1 0-1.5l8.4-5.8A.9.9 0 0 1 12 6.2v4.3l7.6-5.05A.9.9 0 0 1 21 6.2z"/></svg>',
  shuf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.6 0 2.8-1.3 3.9-3M14.6 10c1-1.7 2.2-3 3.9-3H21M18 4l3 3-3 3"/></svg>',
  rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
  rep1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/><path d="M11 10.5l1.5-1V15" stroke-width="1.9"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h12M4 11h12M4 16h7M17 14v7M13.5 17.5h7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  queue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 11h16M4 16h9M16 15l4 2.5-4 2.5z"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  restore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9M7 14l5-5 5 5M5 3h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>',
  disc: '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#140608" style="stroke:var(--line)" stroke-width="3"/><g fill="none" stroke="#ffffff14" stroke-width="2"><circle cx="100" cy="100" r="82"/><circle cx="100" cy="100" r="70"/><circle cx="100" cy="100" r="58"/><circle cx="100" cy="100" r="46"/></g><path d="M100 18a82 82 0 0 1 71 41" stroke="#ffffff30" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="100" cy="100" r="30" style="fill:var(--acc)"/><circle cx="100" cy="100" r="5" fill="#140608"/></svg>'
};

/* ---------------- storage ---------------- */
const DB = (() => {
  let dbp;
  const open = () => dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open('my-music', 2);
    r.onupgradeneeded = () => {
      const d = r.result, has = n => d.objectStoreNames.contains(n);
      if (!has('tracks')) d.createObjectStore('tracks', { keyPath: 'id' });
      if (!has('audio')) d.createObjectStore('audio');
      if (!has('playlists')) d.createObjectStore('playlists', { keyPath: 'id' });
      // Song details from a backup, waiting for the matching music file to be imported again.
      if (!has('pending')) d.createObjectStore('pending', { keyPath: 'key' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const tx = async (store, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode), s = t.objectStore(store);
      let out; const r = fn(s);
      if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out);
      t.onerror = t.onabort = () => rej(t.error);
    });
  };
  return {
    all: st => tx(st, 'readonly', s => s.getAll()),
    get: (st, k) => tx(st, 'readonly', s => s.get(k)),
    put: (st, v, k) => tx(st, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k)),
    del: (st, k) => tx(st, 'readwrite', s => s.delete(k))
  };
})();
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mm-' + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mm-' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
};

/* ---------------- state ---------------- */
const hot = window.claude?.hot;
const S = {
  tracks: [], byId: new Map(), lists: [],
  tab: 'songs', listId: null, q: '', sort: LS.get('sort', 'added'),
  queue: [], qi: -1, order: [], from: '',
  shuffle: LS.get('shuffle', false), repeat: LS.get('repeat', 'off'),
  loadedId: null, pendingSeek: 0
};
const audio = $('audio');
const covers = new Map();
const coverUrl = (t, key = t?.id) => {
  if (!t?.cover) return null;
  if (!covers.has(key)) { try { covers.set(key, URL.createObjectURL(t.cover)); } catch (e) { return null; } }
  return covers.get(key);
};
const dropCover = key => { if (covers.has(key)) { URL.revokeObjectURL(covers.get(key)); covers.delete(key); } artCache.delete(key); };
// A playlist shows its own cover, or else the first song in it that has one.
function listArt(p) {
  if (p.cover) { const u = coverUrl(p, 'pl:' + p.id); if (u) return `<img src="${u}" alt="" loading="lazy">`; }
  const first = p.ids.map(id => S.byId.get(id)).find(t => t?.cover);
  return first ? artHtml(first) : I.list;
}
const artHtml = t => { const u = coverUrl(t); return u ? `<img src="${u}" alt="" loading="lazy">` : I.note; };

let toastT;
function toast(msg, ms = 2600) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); if (ms) toastT = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------------- import ---------------- */
const AUDIO_EXT = /\.(mp3|m4a|m4b|aac|wav|wave|flac|aif|aiff|caf|alac|mp4|ogg|opus|oga|webm)$/i;
function fromName(name) {
  const base = name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const m = base.match(/^\s*(?:\d{1,3}[\s.\-_]+)?(.+?)\s+-\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { artist: '', title: base.replace(/^\d{1,3}[\s.\-]+/, '') || base };
}
async function shrinkCover(cover) {
  // Keep a 600px JPEG for lists and the lock screen, and its average colour for the player.
  try {
    const blob = new Blob([cover.data], { type: cover.mime });
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height);
    const t = document.createElement('canvas'); t.width = t.height = 1;
    const tg = t.getContext('2d'); tg.drawImage(c, 0, 0, 1, 1);
    const [r, gg, b] = tg.getImageData(0, 0, 1, 1).data;
    const out = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
    return { blob: out || blob, tint: [r, gg, b] };
  } catch (e) {
    return { blob: new Blob([cover.data], { type: cover.mime }), tint: null };
  }
}
async function storeAudio(id, file) {
  try { await DB.put('audio', file, id); }
  catch (e) { await DB.put('audio', { buf: await file.arrayBuffer(), type: file.type }, id); }
}
async function importFiles(files) {
  files = [...files].filter(f => f.type.startsWith('audio/') || AUDIO_EXT.test(f.name) || f.type === 'video/mp4');
  if (!files.length) { toast('沒有找到音樂檔，請選 MP3、M4A、AAC、WAV 或 FLAC。'); return; }
  try { await navigator.storage?.persist?.(); } catch (e) { /* not offered */ }
  let done = 0, skipped = 0, failed = 0, relinked = 0; const added = [];
  for (const f of files) {
    toast(`匯入中 ${done + skipped + failed + 1}/${files.length}…`, 0);
    if (S.tracks.some(t => t.file === f.name && t.size === f.size)) { skipped++; continue; }
    try {
      const tags = await TagReader.read(f);
      const guess = fromName(f.name);
      const t = {
        id: uid(), file: f.name, size: f.size, type: f.type || '',
        title: tags.title || guess.title, artist: tags.artist || guess.artist || '', album: tags.album || '',
        duration: tags.duration || 0, added: Date.now(), cover: null, tint: null
      };
      if (tags.cover) { const c = await shrinkCover(tags.cover); t.cover = c.blob; t.tint = c.tint; }
      if (await applyPending(t)) relinked++;
      await storeAudio(t.id, f);
      await DB.put('tracks', t);
      S.tracks.push(t); S.byId.set(t.id, t); added.push(t); done++;
    } catch (e) { failed++; console.error(e); }
  }
  render();
  const parts = [`已加入 ${done} 首`];
  if (relinked) parts.push(`${relinked} 首套用了備份裡的名稱、封面和播放清單`);
  if (skipped) parts.push(`${skipped} 首已經在資料庫裡`);
  if (failed) parts.push(`${failed} 首沒辦法存（手機空間可能不夠）`);
  toast(parts.join('，'), 4000);
  probeDurations(added.filter(t => !t.duration));
}
async function probeDurations(list) {
  for (const t of list) {
    const blob = await getAudio(t.id); if (!blob) continue;
    const url = URL.createObjectURL(blob); const a = new Audio(); a.preload = 'metadata';
    const d = await new Promise(res => {
      const done = v => { clearTimeout(tm); res(v); };
      const tm = setTimeout(() => done(0), 3000);
      a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => done(0);
      a.src = url;
    });
    a.removeAttribute('src'); URL.revokeObjectURL(url);
    if (d) { t.duration = d; await DB.put('tracks', t).catch(() => {}); }
  }
  if (list.length) render();
}
async function getAudio(id) {
  const v = await DB.get('audio', id);
  if (!v) return null;
  return v instanceof Blob ? v : new Blob([v.buf], { type: v.type });
}

/* ---------------- views ---------------- */
const sorters = {
  added: (a, b) => b.added - a.added,
  title: (a, b) => a.title.localeCompare(b.title, 'zh-Hant'),
  artist: (a, b) => (a.artist || '\uffff').localeCompare(b.artist || '\uffff', 'zh-Hant') || a.title.localeCompare(b.title, 'zh-Hant')
};
function visibleSongs() {
  const q = S.q.trim().toLowerCase();
  let list = S.tracks.filter(t => !q || (t.title + ' ' + t.artist + ' ' + t.album + ' ' + t.file).toLowerCase().includes(q));
  return list.sort(sorters[S.sort] || sorters.added);
}
const curId = () => S.queue[S.qi];
function songRow(t, i, extra = '') {
  const sub = [t.artist || '未知歌手', t.duration ? fmt(t.duration) : ''].filter(Boolean).join(' · ');
  if (S.sel && S.tab === 'songs') {
    const on = S.sel.has(t.id);
    return `<div class="row selrow${on ? ' on' : ''}"><button class="hit" data-sel="${esc(t.id)}" aria-pressed="${on}"><span class="chk">${I.check}</span><span class="art">${artHtml(t)}</span><span class="meta"><span class="t">${esc(t.title)}</span><span class="s">${esc(sub)}</span></span></button></div>`;
  }
  return `<div class="row${t.id === curId() ? ' now' : ''}">
    <button class="hit" data-play="${i}"><span class="art">${artHtml(t)}</span><span class="meta"><span class="t">${esc(t.title)}</span><span class="s">${esc(sub)}</span></span></button>
    ${extra}<button class="icon" data-more="${esc(t.id)}" aria-label="更多選項">${I.more}</button></div>`;
}
function render() {
  $('tabSongs').setAttribute('aria-selected', S.tab === 'songs');
  $('tabLists').setAttribute('aria-selected', S.tab !== 'songs');
  const v = $('view');
  if (S.tab === 'songs') v.innerHTML = renderSongs();
  else if (S.listId && S.lists.some(p => p.id === S.listId)) v.innerHTML = renderList();
  else { S.listId = null; v.innerHTML = renderLists(); }
  if (S.tab === 'songs') showStorage();
  if (S.tab !== 'songs') S.sel = null;
  document.body.classList.toggle('selecting', !!S.sel);
  $('selbar').hidden = !S.sel;
  if (S.sel) updateSel();
  hot?.snapshot?.(() => ({ tab: S.tab, listId: S.listId, q: S.q }));
}
// Slide the view in like an iPhone screen: from the right when going in, from the left when going back.
function slide(dir) {
  if (reduced()) return;
  const v = $('view');
  v.classList.remove('pin', 'pback'); void v.offsetWidth;
  v.classList.add(dir === 'back' ? 'pback' : 'pin');
}
$('view').addEventListener('animationend', () => $('view').classList.remove('pin', 'pback'));
function updateSel() {
  const n = S.sel.size, all = S.view?.length && S.view.every(id => S.sel.has(id));
  if ($('selCount')) $('selCount').textContent = n ? `已選 ${n} 首` : '點歌曲來選取';
  if ($('selAll')) $('selAll').textContent = all ? '全部取消' : '全選';
  $('selbar').querySelectorAll('button').forEach(b => { b.disabled = !n; });
}
function renderSongs() {
  if (!S.tracks.length) return `<div class="empty">${I.disc}
    <h2>還沒有音樂</h2><p>音樂只會存在這支手機裡，不會上傳到任何地方。</p>
    <ol class="steps"><li>先把下載的音樂存到「檔案」app。</li><li>按「匯入音樂」，到「瀏覽」裡找到那個資料夾。</li><li>按右上角「選取」，一次選好幾首，再按「打開」。</li></ol>
    <button class="pill" data-act="import">${I.plus}匯入音樂</button></div>`;
  const opt = (v, l) => `<option value="${v}"${S.sort === v ? ' selected' : ''}>${l}</option>`;
  return `<div class="tools"><input class="search" id="search" type="search" placeholder="搜尋歌名、歌手、專輯" value="${esc(S.q)}" autocomplete="off">
    <select id="sort" aria-label="排序">${opt('added', '最近加入')}${opt('title', '歌名')}${opt('artist', '歌手')}</select></div>
    ${S.sel
      ? `<div class="btns selhead"><span class="selcount" id="selCount"></span><button class="pill soft" data-act="selall" id="selAll">全選</button><button class="pill" data-act="seldone">完成</button></div>`
      : `<div class="btns"><button class="pill" data-act="playall">${I.play}播放</button><button class="pill soft" data-act="shuffleall">${I.shuf}隨機播放</button><button class="pill soft" data-act="select">${I.check}選取</button></div>`}
    <div id="songList">${songListHtml()}</div>
    <p class="foot" id="storage">音樂存在這支手機的瀏覽器裡。</p>`;
}
function songListHtml() {
  const list = visibleSongs();
  S.view = list.map(t => t.id);
  return `<div class="count">${list.length} 首${S.q ? '（搜尋結果）' : ''}</div>
    ${list.map((t, i) => songRow(t, i)).join('') || '<p class="count">找不到符合的歌。</p>'}`;
}
function renderLists() {
  const rows = S.lists.map(p => {
    return `<div class="row"><button class="hit" data-open="${esc(p.id)}"><span class="art">${listArt(p)}</span>
      <span class="meta"><span class="t">${esc(p.name)}</span><span class="s">${p.ids.filter(id => S.byId.has(id)).length} 首</span></span></button></div>`;
  }).join('');
  return `<div class="btns"><button class="pill" data-act="newlist">${I.plus}新增播放清單</button></div>
    ${rows || `<div class="empty"><p>還沒有播放清單。新增一個，再從歌曲旁的「⋯」把歌加進來。</p></div>`}`;
}
function renderList() {
  const p = S.lists.find(x => x.id === S.listId);
  const tracks = p.ids.map(id => S.byId.get(id)).filter(Boolean);
  S.view = tracks.map(t => t.id);
  const total = tracks.reduce((s, t) => s + (t.duration || 0), 0);
  const edit = S.editList;
  return `<button class="back" data-act="lists">${I.back}播放清單</button>
    <div class="plhead"><span class="art">${listArt(p)}</span><div><h2>${esc(p.name)}</h2>
    <div class="s">${tracks.length} 首${total ? ' · ' + fmt(total) : ''}</div></div></div>
    <div class="btns">${tracks.length ? `<button class="pill" data-act="playall">${I.play}播放</button><button class="pill soft" data-act="shuffleall">${I.shuf}隨機</button>` : ''}
    <button class="pill soft" data-act="addto">${I.plus}加歌</button><button class="pill soft" data-act="editlist">${edit ? '完成' : '編輯'}</button>
    <button class="icon" data-act="listmenu" aria-label="清單選項">${I.more}</button></div>
    ${tracks.map((t, i) => edit
      ? `<div class="row"><span class="art">${artHtml(t)}</span><span class="meta"><span class="t">${esc(t.title)}</span><span class="s">${esc(t.artist || '未知歌手')}</span></span>
         <button class="icon" data-mv="${i}:-1" aria-label="往上移"${i ? '' : ' disabled'}>${I.up}</button><button class="icon" data-mv="${i}:1" aria-label="往下移"${i < tracks.length - 1 ? '' : ' disabled'}>${I.dn}</button>
         <button class="icon" data-rm="${i}" aria-label="從清單移除">${I.minus}</button></div>`
      : songRow(t, i)).join('') || '<p class="count">這個清單還沒有歌。按「加歌」挑歌進來。</p>'}`;
}
async function showStorage() {
  const el = $('storage'); if (!el) return;
  if (!navigator.storage?.estimate) { el.textContent = `${S.tracks.length} 首歌存在這支手機的瀏覽器裡。`; return; }
  try {
    const { usage, quota } = await navigator.storage.estimate();
    const persisted = await navigator.storage.persisted?.();
    const mine = S.tracks.reduce((n, t) => n + (t.size || 0) + (t.cover?.size || 0), 0);
    const used = Math.max(usage || 0, mine);
    const mb = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n >= 1e6 ? Math.round(n / 1e6) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
    el.textContent = `${S.tracks.length} 首歌存在這支手機的瀏覽器裡，大約用了 ${mb(used)}${quota ? `，最多可以放大約 ${mb(quota)}` : ''}。${persisted ? '' : 'iPhone 可能會清掉很久沒打開的網頁資料。'}原始音樂檔請留在「檔案」，也記得用右上角的調色盤按鈕「備份歌單到檔案」。`;
  } catch (e) { /* ignore */ }
}

/* ---------------- themes ---------------- */
const THEMES = [
  { k: 'berry', n: '莓果紅', h: 350, s: 1, d: '#ff4560', l: '#d81f3c' },
  { k: 'sunset', n: '夕陽橘', h: 18, s: 1, d: '#ff7a3d', l: '#cf4f12' },
  { k: 'sakura', n: '櫻花粉', h: 330, s: 1, d: '#ff7eb6', l: '#c93a7f' },
  { k: 'ocean', n: '海洋藍', h: 214, s: 1, d: '#4ba3ff', l: '#1764cc' },
  { k: 'lavender', n: '薰衣草', h: 266, s: 0.9, d: '#a985ff', l: '#6d3fd6' },
  { k: 'forest', n: '森林綠', h: 152, s: 0.8, d: '#3ccf87', l: '#11804a' },
  { k: 'gold', n: '琥珀金', h: 40, s: 0.9, d: '#ffbf3c', l: '#a86a00' },
  { k: 'mono', n: '石墨黑白', h: 0, s: 0, d: '#f2f2f2', l: '#1a1a1a', od: '#111111', ol: '#ffffff' }
];
const MODES = [['auto', '跟著系統'], ['light', '淺色'], ['dark', '深色']];
S.theme = LS.get('theme', 'berry'); S.mode = LS.get('mode', 'auto');
const theme = () => THEMES.find(t => t.k === S.theme) || THEMES[0];
function applyTheme() {
  const th = theme(), root = document.documentElement, attr = root.dataset.theme;
  const dark = S.mode === 'dark' || (S.mode === 'auto' && (attr === 'dark' || (attr !== 'light' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches)));
  const h = th.h, sat = v => Math.round(v * th.s) + '%';
  const v = dark
    ? { bg: `hsl(${h} ${sat(42)} 8%)`, panel: `hsl(${h} ${sat(30)} 13%)`, line: `hsl(${h} ${sat(24)} 21%)`, ink: `hsl(${h} ${sat(60)} 96%)`, mute: `hsl(${h} ${sat(22)} 72%)`, acc: th.d, onacc: th.od || '#ffffff' }
    : { bg: '#ffffff', panel: `hsl(${h} ${sat(70)} 95%)`, line: `hsl(${h} ${sat(50)} 88%)`, ink: `hsl(${h} ${sat(55)} 12%)`, mute: `hsl(${h} ${sat(15)} 38%)`, acc: th.l, onacc: th.ol || '#ffffff' };
  for (const [k, x] of Object.entries(v)) root.style.setProperty('--' + k, x);
  root.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', v.bg);
  S.dark = dark;
  if (curId()) updateNow();
}
function themeSheet() {
  openSheet(`<h3>備份</h3><p>歌曲和播放清單存在這個 app 裡。存一份備份到「檔案」，刪掉 app 或 iPhone 清掉資料後就能還原。</p>
    <button class="opt" data-act="backup">${I.save}備份歌單到「檔案」</button>
    <button class="opt" data-act="restore">${I.restore}從備份還原</button>
    <h3 style="margin-top:18px">主題顏色</h3><div class="sw">${THEMES.map(t => `<button class="swatch" data-tk="${t.k}" aria-pressed="${t.k === theme().k}" style="--c:${S.dark ? t.d : t.l}"><span></span>${t.n}</button>`).join('')}</div>
    <h3>外觀</h3><div class="tabs">${MODES.map(([k, n]) => `<button data-mode="${k}" aria-selected="${S.mode === k}">${n}</button>`).join('')}</div>`);
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ---------------- backup and restore ---------------- */
// The backup holds names, covers, playlists and settings, not the music itself:
// the original files stay in the Files app and are matched again by file name and size.
const keyOf = t => t.file + '|' + t.size;
const toDataUrl = b => new Promise(res => { if (!b) return res(null); const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(b); });
const fromDataUrl = u => { try { const [h, d] = u.split(','); const bin = atob(d); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: h.slice(5).split(';')[0] || 'image/jpeg' }); } catch (e) { return null; } };
async function makeBackup() {
  const pending = await DB.all('pending').catch(() => []);
  const tracks = [];
  for (const t of S.tracks) tracks.push({ key: keyOf(t), file: t.file, size: t.size, title: t.title, artist: t.artist, album: t.album, added: t.added, tint: t.tint, cover: await toDataUrl(t.cover) });
  for (const p of pending) if (!tracks.some(x => x.key === p.key)) tracks.push(p);
  const playlists = [];
  for (const p of S.lists) playlists.push({ name: p.name, created: p.created, cover: await toDataUrl(p.cover), keys: p.ids.map(id => S.byId.get(id)).filter(Boolean).map(keyOf).concat(p.pendingKeys || []) });
  const json = JSON.stringify({ app: 'my-music', version: 1, saved: new Date().toISOString(), theme: S.theme, mode: S.mode, tracks, playlists });
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return new File([json], `我的音樂備份-${stamp}.json`, { type: 'application/json' });
}
async function applyPending(t) {
  const p = await DB.get('pending', keyOf(t)).catch(() => null);
  if (!p) return false;
  t.title = p.title || t.title; t.artist = p.artist ?? t.artist; t.album = p.album ?? t.album;
  if (p.added) t.added = p.added;
  if (p.cover) { const b = fromDataUrl(p.cover); if (b) { t.cover = b; t.tint = p.tint || null; } }
  for (const pl of S.lists) {
    const i = (pl.pendingKeys || []).indexOf(p.key);
    if (i >= 0) { pl.pendingKeys.splice(i, 1); if (!pl.ids.includes(t.id)) pl.ids.push(t.id); await saveList(pl); }
  }
  await DB.del('pending', p.key);
  return true;
}
async function restoreBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { data = null; }
  if (!data || data.app !== 'my-music' || !Array.isArray(data.tracks)) { toast('這不是「我的音樂」的備份檔。', 4000); return; }
  const byKey = new Map(S.tracks.map(t => [keyOf(t), t]));
  let matched = 0, waiting = 0;
  for (const b of data.tracks) {
    if (!b || typeof b.key !== 'string') continue;
    const t = byKey.get(b.key);
    if (t) {
      t.title = String(b.title || t.title); t.artist = String(b.artist ?? t.artist); t.album = String(b.album ?? t.album);
      if (b.cover) { const blob = fromDataUrl(b.cover); if (blob) { t.cover = blob; t.tint = Array.isArray(b.tint) ? b.tint : null; dropCover(t.id); } }
      await DB.put('tracks', t); matched++;
    } else {
      await DB.put('pending', { key: b.key, file: String(b.file || ''), size: +b.size || 0, title: String(b.title || ''), artist: String(b.artist || ''), album: String(b.album || ''), added: +b.added || 0, tint: Array.isArray(b.tint) ? b.tint : null, cover: typeof b.cover === 'string' && b.cover.startsWith('data:image/') ? b.cover : null });
      waiting++;
    }
  }
  let lists = 0;
  for (const bp of data.playlists || []) {
    if (!bp || typeof bp.name !== 'string') continue;
    let p = S.lists.find(x => x.name === bp.name);
    if (!p) { p = { id: uid(), name: bp.name, ids: [], created: +bp.created || Date.now() }; S.lists.push(p); }
    p.pendingKeys = p.pendingKeys || [];
    for (const k of bp.keys || []) {
      const t = byKey.get(k);
      if (t) { if (!p.ids.includes(t.id)) p.ids.push(t.id); }
      else if (!p.pendingKeys.includes(k)) p.pendingKeys.push(k);
    }
    if (bp.cover && !p.cover) p.cover = fromDataUrl(bp.cover);
    await saveList(p); lists++;
  }
  if (THEMES.some(x => x.k === data.theme)) { S.theme = data.theme; LS.set('theme', S.theme); }
  if (MODES.some(([k]) => k === data.mode)) { S.mode = data.mode; LS.set('mode', S.mode); }
  applyTheme(); render();
  openSheet(`<h3>還原好了</h3><p>${matched} 首歌套用了備份裡的名稱和封面，還原了 ${lists} 個播放清單。${waiting ? `還有 ${waiting} 首歌要從「檔案」再匯入一次，匯入後會自動套用名稱、封面，放回原本的播放清單。` : ''}</p>
    <div class="btns">${waiting ? `<button class="pill soft" data-act="close">稍後</button><button class="pill" data-act="import">${I.plus}匯入音樂</button>` : '<button class="pill" data-act="close">好</button>'}</div>`);
}
let backupFile = null;
async function backupSheet() {
  openSheet(`<h3>正在準備備份…</h3>`);
  try { backupFile = await makeBackup(); } catch (e) { openSheet(`<h3>備份沒有成功</h3><p>請再試一次。</p>`); return; }
  const url = URL.createObjectURL(backupFile);
  const canShare = !!navigator.canShare?.({ files: [backupFile] });
  openSheet(`<h3>備份準備好了</h3><p>${S.tracks.length} 首歌、${S.lists.length} 個播放清單。${canShare ? '按「存到檔案」後選「儲存到檔案」，' : '按「下載備份檔」，'}放在你的音樂旁邊最好找。</p>
    <div class="btns">${canShare ? `<button class="pill" data-act="shareBackup">${I.save}存到檔案</button>` : ''}<a class="pill${canShare ? ' soft' : ''}" href="${url}" download="${esc(backupFile.name)}">下載備份檔</a></div>`);
}

/* ---------------- sheets ---------------- */
const sheet = $('sheet'), sheetBody = $('sheetBody');
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// A plain fixed layer (not <dialog>): on iPhone a <dialog> sat too high while it animated, then jumped down.
let closeT = null;
function openSheet(html) {
  if (closeT) finishClose();
  sheetBody.innerHTML = '<div class="grab"></div>' + html;
  sheetBody.scrollTop = 0;
  if (sheet.hidden) {
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    void sheetBody.offsetHeight; // start from below the screen
    requestAnimationFrame(() => sheet.classList.add('show'));
  }
}
function finishClose() {
  clearTimeout(closeT); closeT = null;
  sheet.classList.remove('closing', 'show');
  sheetBody.style.transform = ''; sheetBody.style.transition = '';
  sheet.hidden = true;
  document.body.style.overflow = '';
  if (S.pickerOpen) { S.pickerOpen = false; render(); }
}
function closeSheet() {
  if (sheet.hidden || closeT) return;
  if (reduced()) { finishClose(); return; }
  sheet.classList.add('closing'); // slide down, then hide
  sheet.classList.remove('show');
  closeT = setTimeout(finishClose, 240);
}
$('sheetBack').addEventListener('click', closeSheet);
{ // drag the menu down to close it
  let y0 = null, dy = 0;
  sheetBody.addEventListener('touchstart', e => {
    if (closeT || sheetBody.scrollTop > 0 || e.target.closest('[data-scroll],input')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  sheetBody.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    if (dy) { sheetBody.style.transition = 'none'; sheetBody.style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  sheetBody.addEventListener('touchend', () => {
    if (y0 == null) return; y0 = null;
    sheetBody.style.transition = '';
    sheetBody.style.transform = '';
    if (dy > 80) closeSheet();
  });
}
function trackSheet(id) {
  const t = S.byId.get(id); if (!t) return;
  S.sheetTrack = id; S.sheetIds = null;
  const inList = S.tab === 'lists' && S.lists.find(p => p.id === S.listId)?.ids.includes(id);
  openSheet(`<h3>${esc(t.title)}</h3><p>${esc([t.artist, t.album].filter(Boolean).join(' · ') || t.file)}</p>
    <button class="opt" data-act="playnext">${I.queue}下一首播放</button>
    <button class="opt" data-act="pickList">${I.list}加入播放清單</button>
    <button class="opt" data-act="rename">${I.pen}修改歌名和歌手</button>
    <button class="opt" data-act="setCover">${I.img}${t.cover ? '更換封面' : '加上封面'}</button>
    ${t.cover ? `<button class="opt" data-act="rmCover">${I.minus}移除封面</button>` : ''}
    ${inList ? `<button class="opt" data-act="rmFromList">${I.minus}從這個清單移除</button>` : ''}
    <button class="opt danger" data-act="askDelete">${I.trash}從手機刪除</button>`);
}
function nameSheet(title, value, act, label = '儲存') {
  openSheet(`<h3>${esc(title)}</h3><input type="text" id="nameIn" value="${esc(value)}" maxlength="80" autocomplete="off">
    <div class="btns"><button class="pill soft" data-act="close">取消</button><button class="pill" data-act="${act}">${esc(label)}</button></div>`);
  setTimeout(() => $('nameIn')?.focus(), 50);
}
async function saveList(p) { await DB.put('playlists', p); }

/* ---------------- playback ---------------- */
const SILENT = (() => { // 0.1 s of silence, used to unlock audio on the first tap in iOS
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
})();
let unlocked = false, curUrl = null;
function unlock() {
  // Must run inside the tap itself; IndexedDB reads come after an await.
  if (unlocked) return; unlocked = true;
  if (!audio.src || audio.src === location.href) { audio.src = SILENT; audio.play().catch(() => {}); }
}
function shuffled(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function startQueue(ids, start, from, forceShuffle) {
  unlock();
  if (!ids.length) return;
  if (forceShuffle) { S.shuffle = true; LS.set('shuffle', true); }
  S.order = ids.slice(); S.from = from;
  if (S.shuffle) {
    const first = start == null ? ids[Math.floor(Math.random() * ids.length)] : ids[start];
    S.queue = [first, ...shuffled(ids.filter(x => x !== first))]; S.qi = 0;
  } else { S.queue = ids.slice(); S.qi = start ?? 0; }
  load(true);
}
async function load(autoplay, seek = 0) {
  const id = curId(), t = S.byId.get(id);
  if (!t) { stopAll(); return; }
  updateNow();
  saveState();
  try {
    const blob = await getAudio(id);
    if (curId() !== id) return; // user skipped again meanwhile
    if (!blob) { toast('這首歌的檔案不見了，請重新匯入。'); return; }
    if (curUrl) URL.revokeObjectURL(curUrl);
    curUrl = URL.createObjectURL(blob.type ? blob : new Blob([blob], { type: t.type || 'audio/mpeg' }));
    S.loadedId = id; S.pendingSeek = seek;
    audio.src = curUrl;
    audio.load();
    if (autoplay) await playNow();
  } catch (e) { console.error(e); toast('讀不到這首歌，可能是 iPhone 不支援這種格式。'); }
}
async function playNow() {
  try { await audio.play(); $('note').textContent = ''; }
  catch (e) {
    if (e.name === 'NotAllowedError') $('note').textContent = '按一下播放鍵開始。';
    else if (e.name !== 'AbortError') $('note').textContent = '這首歌沒辦法播放，可能是格式不支援。';
  }
}
function togglePlay() {
  unlock();
  if (S.qi < 0) { const ids = S.view?.length ? S.view : S.tracks.map(t => t.id); startQueue(ids, S.shuffle ? null : 0, ''); return; }
  if (S.loadedId !== curId()) { load(true, LS.get('pos', 0)); return; }
  if (audio.paused) playNow(); else audio.pause();
}
function step(dir, auto) {
  if (!S.queue.length) return;
  if (dir < 0 && audio.currentTime > 3 && !auto) { audio.currentTime = 0; return; }
  let i = S.qi + dir;
  if (i >= S.queue.length) {
    if (S.repeat === 'all') { if (S.shuffle) S.queue = shuffled(S.queue); i = 0; }
    else if (auto) { audio.pause(); audio.currentTime = 0; updateButtons(); return; } // end of the queue
    else i = 0;
  }
  if (i < 0) i = S.repeat === 'all' ? S.queue.length - 1 : 0;
  S.qi = i; load(true);
}
function playNext(id) {
  if (S.qi < 0) { startQueue([id], 0, ''); return; }
  const at = S.queue.indexOf(id);
  if (at >= 0) { if (at <= S.qi) S.qi--; S.queue.splice(at, 1); }
  S.queue.splice(S.qi + 1, 0, id); saveState(); toast('下一首會播這首。');
}
function setShuffle(on) {
  S.shuffle = on; LS.set('shuffle', on);
  if (S.qi >= 0) {
    const cur = curId();
    if (on) S.queue = [cur, ...shuffled(S.queue.filter(x => x !== cur))], S.qi = 0;
    else { S.queue = S.order.filter(id => S.byId.has(id)); S.qi = Math.max(0, S.queue.indexOf(cur)); }
    saveState();
  }
  updateButtons();
}
function stopAll() {
  audio.pause(); audio.removeAttribute('src'); S.queue = []; S.qi = -1; S.loadedId = null;
  if (curUrl) { URL.revokeObjectURL(curUrl); curUrl = null; }
  saveState(); updateNow();
}
function saveState() {
  LS.set('queue', { queue: S.queue, qi: S.qi, order: S.order, from: S.from });
}

/* ---------------- now playing UI ---------------- */
function updateNow() {
  const t = S.byId.get(curId());
  $('mini').hidden = !t;
  if (!t) { setFull(false); setSession(null); return; }
  $('miniArt').innerHTML = artHtml(t); $('fullArt').innerHTML = coverUrl(t) ? `<img src="${coverUrl(t)}" alt="">` : I.disc;
  $('miniTitle').textContent = $('fullTitle').textContent = t.title;
  $('miniArtist').textContent = $('fullArtist').textContent = t.artist || '未知歌手';
  $('fullFrom').textContent = S.from;
  const k = 0.45; // darken so white text stays readable
  const th = theme();
  $('full').style.background = t.tint
    ? `rgb(${Math.round(t.tint[0] * k)},${Math.round(t.tint[1] * k)},${Math.round(t.tint[2] * k)})`
    : `hsl(${th.h} ${Math.round(45 * th.s)}% 20%)`;
  $('dur').textContent = fmt(t.duration);
  document.querySelectorAll('.row.now').forEach(r2 => r2.classList.remove('now'));
  document.querySelectorAll('[data-play]').forEach(btn => {
    const ids = S.view || [];
    if (ids[+btn.dataset.play] === t.id) btn.parentElement.classList.add('now');
  });
  setSession(t);
  updateButtons();
}
function updateButtons() {
  const playing = !audio.paused && S.loadedId === curId();
  $('play').innerHTML = $('miniPlay').innerHTML = playing ? I.pause : I.play;
  $('play').setAttribute('aria-label', playing ? '暫停' : '播放'); $('miniPlay').setAttribute('aria-label', playing ? '暫停' : '播放');
  $('shuf').classList.toggle('on', S.shuffle); $('shuf').setAttribute('aria-pressed', S.shuffle);
  $('rep').innerHTML = S.repeat === 'one' ? I.rep1 : I.rep; $('rep').classList.toggle('on', S.repeat !== 'off');
  $('rep').setAttribute('aria-label', { off: '重複播放：關', all: '重複播放：全部', one: '重複播放：單曲' }[S.repeat]);
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}
let dragging = false;
function updateTime() {
  const d = isFinite(audio.duration) ? audio.duration : (S.byId.get(curId())?.duration || 0);
  const c = audio.currentTime || 0, pct = d ? (c / d) * 100 : 0;
  $('miniBar').style.width = pct + '%';
  if (!dragging) { $('seek').value = Math.round(pct * 10); $('seek').style.setProperty('--p', pct + '%'); $('cur').textContent = fmt(c); }
  $('dur').textContent = fmt(d);
}

/* ---------------- lock screen (Media Session) ---------------- */
function setSession(t) {
  if (!('mediaSession' in navigator)) return;
  try {
    if (!t) { navigator.mediaSession.metadata = null; return; }
    const meta = art => new MediaMetadata({
      title: t.title, artist: t.artist || '', album: t.album || '',
      artwork: art ? [{ src: art, sizes: '600x600', type: t.cover.type || 'image/jpeg' }] : []
    });
    navigator.mediaSession.metadata = meta(null);
    if (t.cover) artData(t).then(u => { if (u && curId() === t.id) navigator.mediaSession.metadata = meta(u); });
  } catch (e) { /* older Safari */ }
}
const artCache = new Map();
function artData(t) {
  if (!artCache.has(t.id)) artCache.set(t.id, new Promise(res => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(t.cover);
  }));
  return artCache.get(t.id);
}
if ('mediaSession' in navigator) {
  const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) { /* unsupported action */ } };
  h('play', () => togglePlay());
  h('pause', () => audio.pause());
  h('previoustrack', () => step(-1));
  h('nexttrack', () => step(1));
  h('seekto', d => { if (d.seekTime != null) audio.currentTime = d.seekTime; });
}
let lastPos = 0;
function setPosition() {
  if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
  if (!isFinite(audio.duration) || !audio.duration) return;
  try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: audio.playbackRate || 1 }); } catch (e) { /* ignore */ }
}

/* ---------------- audio events ---------------- */
audio.addEventListener('loadedmetadata', () => {
  if (audio.src === SILENT) return;
  const t = S.byId.get(S.loadedId);
  if (S.pendingSeek && S.pendingSeek < audio.duration - 1) audio.currentTime = S.pendingSeek;
  S.pendingSeek = 0;
  if (t && isFinite(audio.duration) && Math.abs((t.duration || 0) - audio.duration) > 1) { t.duration = audio.duration; DB.put('tracks', t).catch(() => {}); }
  updateTime(); setPosition();
});
audio.addEventListener('timeupdate', () => {
  if (audio.src === SILENT) return;
  updateTime();
  const now = Date.now();
  if (now - lastPos > 4000) { lastPos = now; LS.set('pos', audio.currentTime); setPosition(); }
});
audio.addEventListener('play', updateButtons);
audio.addEventListener('pause', () => { updateButtons(); if (audio.src !== SILENT) LS.set('pos', audio.currentTime); });
audio.addEventListener('seeked', setPosition);
audio.addEventListener('ended', () => {
  if (audio.src === SILENT) return;
  if (S.repeat === 'one') { audio.currentTime = 0; playNow(); return; }
  step(1, true);
});
audio.addEventListener('error', () => {
  if (!audio.src || audio.src === SILENT || audio.src === location.href) return;
  $('note').textContent = '這首歌沒辦法播放，iPhone 可能不支援這種格式。';
  toast('這首歌沒辦法播放，iPhone 可能不支援這種格式。');
});

/* ---------------- controls ---------------- */
function setFull(open) { const f = $('full'); f.classList.toggle('open', open); f.inert = !open; }
$('importBtn').onclick = () => $('file').click();
$('imgFile').onchange = async e => {
  const f = e.target.files?.[0], target = S.coverFor; e.target.value = ''; S.coverFor = null;
  if (!f || !target) return;
  const c = await shrinkCover({ data: new Uint8Array(await f.arrayBuffer()), mime: f.type || 'image/jpeg' });
  if (target.kind === 'track') {
    const t = S.byId.get(target.id); if (!t) return;
    t.cover = c.blob; t.tint = c.tint; dropCover(t.id); await DB.put('tracks', t);
    if (t.id === curId()) updateNow();
  } else {
    const p = S.lists.find(x => x.id === target.id); if (!p) return;
    p.cover = c.blob; dropCover('pl:' + p.id); await saveList(p);
  }
  closeSheet(); render(); showStorage(); toast('封面換好了。');
};
$('themeBtn').onclick = themeSheet;
$('backupFile').onchange = async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { closeSheet(); await restoreBackup(f); } };
$('file').onchange = e => { const f = e.target.files; if (f?.length) importFiles(f).finally(() => { e.target.value = ''; }); };
$('tabSongs').onclick = () => { S.tab = 'songs'; render(); showStorage(); };
$('tabLists').onclick = () => { S.tab = 'lists'; S.editList = false; S.sel = null; render(); };
function goBack() { S.listId = null; S.editList = false; render(); slide('back'); }
{ // swipe right from the left edge to go back from a playlist
  let x0 = null, y0 = 0;
  $('view').addEventListener('touchstart', e => { const t = e.touches[0]; x0 = S.tab === 'lists' && S.listId && t.clientX < 30 ? t.clientX : null; y0 = t.clientY; }, { passive: true });
  $('view').addEventListener('touchend', e => { const t = e.changedTouches[0]; if (x0 != null && t.clientX - x0 > 80 && Math.abs(t.clientY - y0) < 60) goBack(); x0 = null; });
}
$('miniOpen').onclick = () => { setFull(true); };
$('fullClose').innerHTML = I.down; $('fullMore').innerHTML = I.more;
$('fullClose').onclick = () => setFull(false);
$('fullMore').onclick = () => { if (curId()) trackSheet(curId()); };
$('miniPlay').onclick = $('play').onclick = togglePlay;
$('miniNext').innerHTML = $('next').innerHTML = I.next; $('prev').innerHTML = I.prev; $('shuf').innerHTML = I.shuf;
$('miniNext').onclick = $('next').onclick = () => { unlock(); step(1); };
$('prev').onclick = () => { unlock(); step(-1); };
$('shuf').onclick = () => setShuffle(!S.shuffle);
$('rep').onclick = () => { S.repeat = { off: 'all', all: 'one', one: 'off' }[S.repeat]; LS.set('repeat', S.repeat); updateButtons(); };
const seek = $('seek');
seek.addEventListener('input', () => {
  dragging = true;
  const d = isFinite(audio.duration) ? audio.duration : 0;
  seek.style.setProperty('--p', seek.value / 10 + '%');
  $('cur').textContent = fmt(d * seek.value / 1000);
});
seek.addEventListener('change', () => {
  const d = isFinite(audio.duration) ? audio.duration : 0;
  if (d) audio.currentTime = d * seek.value / 1000;
  dragging = false;
});
// Swipe down on the full player to close it.
{
  let y0 = null;
  $('full').addEventListener('touchstart', e => { y0 = e.target.closest('input,button') ? null : e.touches[0].clientY; }, { passive: true });
  $('full').addEventListener('touchend', e => { if (y0 != null && e.changedTouches[0].clientY - y0 > 90 && $('full').scrollTop <= 0) setFull(false); y0 = null; });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !sheet.hidden) { closeSheet(); return; }
  if (e.target.closest('input,select,textarea') || !sheet.hidden) return;
  if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  else if (e.key === 'ArrowRight' && e.shiftKey) step(1);
  else if (e.key === 'ArrowLeft' && e.shiftKey) step(-1);
  else if (e.key === 'Escape') setFull(false);
});

$('view').addEventListener('input', e => {
  if (e.target.id === 'search') {
    S.q = e.target.value;
    $('songList').innerHTML = songListHtml();
    hot?.snapshot?.(() => ({ tab: S.tab, listId: S.listId, q: S.q }));
  }
});
$('view').addEventListener('change', e => {
  if (e.target.id === 'sort') { S.sort = e.target.value; LS.set('sort', S.sort); render(); }
});

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.play != null) {
    const from = S.tab === 'songs' ? (S.q ? '搜尋結果' : '所有歌曲') : (S.lists.find(p => p.id === S.listId)?.name || '');
    startQueue(S.view, +d.play, from);
    return;
  }
  if (d.more) { trackSheet(d.more); return; }
  if (d.tk) { S.theme = d.tk; LS.set('theme', S.theme); applyTheme(); themeSheet(); return; }
  if (d.mode) { S.mode = d.mode; LS.set('mode', S.mode); applyTheme(); themeSheet(); return; }
  if (d.open) { S.listId = d.open; S.editList = false; render(); window.scrollTo(0, 0); slide('in'); return; }
  if (d.sel) {
    S.sel.has(d.sel) ? S.sel.delete(d.sel) : S.sel.add(d.sel);
    const on = S.sel.has(d.sel);
    b.closest('.row').classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    updateSel(); return;
  }
  if (d.mv) {
    const [i, dir] = d.mv.split(':').map(Number), p = S.lists.find(x => x.id === S.listId);
    const ids = p.ids.filter(id => S.byId.has(id)); const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; p.ids = ids; await saveList(p); render(); return;
  }
  if (d.rm != null) {
    const p = S.lists.find(x => x.id === S.listId);
    const ids = p.ids.filter(id => S.byId.has(id)); ids.splice(+d.rm, 1); p.ids = ids; await saveList(p); render(); return;
  }
  if (d.pl) { // add sheet track to playlist
    const p = S.lists.find(x => x.id === d.pl), ids = S.sheetIds || (S.sheetTrack ? [S.sheetTrack] : []);
    if (p && ids.length) {
      ids.forEach(id => { if (!p.ids.includes(id)) p.ids.push(id); });
      await saveList(p); closeSheet();
      toast(ids.length > 1 ? `已把 ${ids.length} 首加入「${p.name}」` : `已加入「${p.name}」`);
      if (S.sheetIds) S.sel = null;
      S.sheetIds = null; render();
    }
    return;
  }
  if (d.pick) { // toggle a song in the "add songs" picker
    const p = S.lists.find(x => x.id === S.listId); if (!p) return;
    const at = p.ids.indexOf(d.pick);
    if (at >= 0) p.ids.splice(at, 1); else p.ids.push(d.pick);
    await saveList(p);
    b.querySelector('.s').textContent = at >= 0 ? '點一下加入' : '已加入';
    b.querySelector('.t').style.color = at < 0 ? 'var(--acc)' : '';
    return;
  }
  const act = d.act; if (!act) return;
  const t = S.byId.get(S.sheetTrack);
  switch (act) {
    case 'import': $('file').click(); break;
    case 'close': closeSheet(); break;
    case 'playall': startQueue(S.view, S.shuffle ? null : 0, S.tab === 'songs' ? '所有歌曲' : S.lists.find(p => p.id === S.listId)?.name); break;
    case 'shuffleall': startQueue(S.view, null, S.tab === 'songs' ? '所有歌曲' : S.lists.find(p => p.id === S.listId)?.name, true); break;
    case 'lists': goBack(); break;
    case 'select': S.sel = new Set(); render(); break;
    case 'backup': backupSheet(); break;
    case 'shareBackup':
      if (backupFile) navigator.share({ files: [backupFile], title: backupFile.name })
        .then(() => { closeSheet(); toast('備份存好了。'); LS.set('backedUp', Date.now()); })
        .catch(e => { if (e.name !== 'AbortError') toast('沒辦法打開分享，請改按「下載備份檔」。', 4000); });
      break;
    case 'restore': $('backupFile').click(); break;
    case 'seldone': S.sel = null; render(); break;
    case 'selall': {
      const all = S.view.every(id => S.sel.has(id));
      S.view.forEach(id => all ? S.sel.delete(id) : S.sel.add(id));
      $('songList').innerHTML = songListHtml(); updateSel(); break;
    }
    case 'bplay': if (S.sel?.size) { const ids = S.view.filter(id => S.sel.has(id)); S.sel = null; render(); startQueue(ids, S.shuffle ? null : 0, '選取的歌'); } break;
    case 'bnext': if (S.sel?.size) {
      const ids = S.view.filter(id => S.sel.has(id));
      if (S.qi < 0) startQueue(ids, 0, '選取的歌');
      else { [...ids].reverse().forEach(id => playNext(id)); toast(`${ids.length} 首會接在這首後面播放。`); }
      S.sel = null; render();
    } break;
    case 'blist': if (S.sel?.size) {
      S.sheetIds = S.view.filter(id => S.sel.has(id)); S.sheetTrack = null;
      openSheet(`<h3>把 ${S.sheetIds.length} 首加入播放清單</h3><button class="opt" data-act="newlist2">${I.plus}新增播放清單</button>${S.lists.map(p => `<button class="opt" data-pl="${esc(p.id)}">${I.list}${esc(p.name)}</button>`).join('')}`);
    } break;
    case 'bdel': if (S.sel?.size)
      openSheet(`<h3>從手機刪除 ${S.sel.size} 首歌？</h3><p>會從這個 app 和所有播放清單移除。「檔案」app 裡的原始檔不受影響。</p><div class="btns"><button class="pill soft" data-act="close">取消</button><button class="pill" data-act="bdelok">刪除</button></div>`);
      break;
    case 'bdelok': {
      const ids = [...S.sel]; S.sel = null;
      await removeTracks(ids);
      closeSheet(); render(); toast(`已刪除 ${ids.length} 首。`); break;
    }
    case 'editlist': S.editList = !S.editList; render(); break;
    case 'newlist': S.sheetTrack = null; S.sheetIds = null; nameSheet('新增播放清單', '', 'createList', '建立'); break;
    case 'createList': {
      const name = $('nameIn').value.trim() || '新的播放清單';
      const ids = S.sheetIds || (S.sheetTrack ? [S.sheetTrack] : []);
      const p = { id: uid(), name, ids: ids.slice(), created: Date.now() };
      await saveList(p); S.lists.push(p); closeSheet();
      if (ids.length) toast(`已把 ${ids.length} 首加入「${name}」`); else { S.tab = 'lists'; S.listId = p.id; }
      if (S.sheetIds) { S.sel = null; S.sheetIds = null; }
      render(); break;
    }
    case 'listmenu': {
      const p = S.lists.find(x => x.id === S.listId);
      openSheet(`<h3>${esc(p.name)}</h3><button class="opt" data-act="renameList">${I.pen}改名字</button>
        <button class="opt" data-act="setListCover">${I.img}${p.cover ? '更換封面' : '加上封面'}</button>
        ${p.cover ? `<button class="opt" data-act="rmListCover">${I.minus}移除封面</button>` : ''}
        <button class="opt danger" data-act="askDelList">${I.trash}刪除這個清單</button>`);
      break;
    }
    case 'setCover': if (t) { S.coverFor = { kind: 'track', id: t.id }; $('imgFile').click(); } break;
    case 'setListCover': S.coverFor = { kind: 'list', id: S.listId }; $('imgFile').click(); break;
    case 'rmCover':
      if (t) { t.cover = null; t.tint = null; dropCover(t.id); await DB.put('tracks', t); closeSheet(); render(); if (t.id === curId()) updateNow(); }
      break;
    case 'rmListCover': {
      const p = S.lists.find(x => x.id === S.listId);
      if (p) { p.cover = null; dropCover('pl:' + p.id); await saveList(p); }
      closeSheet(); render(); break;
    }
    case 'renameList': nameSheet('播放清單名稱', S.lists.find(x => x.id === S.listId).name, 'saveListName'); break;
    case 'saveListName': {
      const p = S.lists.find(x => x.id === S.listId); p.name = $('nameIn').value.trim() || p.name; await saveList(p); closeSheet(); render(); break;
    }
    case 'askDelList':
      openSheet(`<h3>刪除這個播放清單？</h3><p>歌曲還會留在資料庫裡。</p><div class="btns"><button class="pill soft" data-act="close">取消</button><button class="pill" data-act="delList">刪除</button></div>`);
      break;
    case 'delList':
      await DB.del('playlists', S.listId); S.lists = S.lists.filter(x => x.id !== S.listId); S.listId = null; closeSheet(); render(); break;
    case 'addto': {
      const p = S.lists.find(x => x.id === S.listId);
      S.pickerOpen = true;
      openSheet(`<h3>加歌到「${esc(p.name)}」</h3><div data-scroll style="max-height:50vh;overflow-y:auto">${[...S.tracks].sort(sorters[S.sort]).map(x => {
        const on = p.ids.includes(x.id);
        return `<button class="opt" data-pick="${esc(x.id)}" style="font-weight:400"><span class="art" style="width:40px;height:40px">${artHtml(x)}</span><span class="meta"><span class="t"${on ? ' style="color:var(--acc)"' : ''}>${esc(x.title)}</span><span class="s">${on ? '已加入' : '點一下加入'}</span></span></button>`;
      }).join('') || '<p>先到「歌曲」匯入音樂。</p>'}</div><div class="btns" style="margin-top:12px"><button class="pill" data-act="close">完成</button></div>`);
      break;
    }
    case 'playnext': if (t) playNext(t.id); closeSheet(); break;
    case 'pickList':
      openSheet(`<h3>加入播放清單</h3><button class="opt" data-act="newlist2">${I.plus}新增播放清單</button>${S.lists.map(p => `<button class="opt" data-pl="${esc(p.id)}">${I.list}${esc(p.name)}</button>`).join('')}`);
      break;
    case 'newlist2': nameSheet('新增播放清單', '', 'createList', '建立'); break;
    case 'rename':
      if (!t) break;
      openSheet(`<h3>修改歌曲資訊</h3><input type="text" id="tIn" value="${esc(t.title)}" placeholder="歌名" maxlength="120"><input type="text" id="aIn" value="${esc(t.artist)}" placeholder="歌手" maxlength="120"><input type="text" id="alIn" value="${esc(t.album)}" placeholder="專輯" maxlength="120">
        <div class="btns"><button class="pill soft" data-act="close">取消</button><button class="pill" data-act="saveTrack">儲存</button></div>`);
      break;
    case 'saveTrack':
      if (!t) break;
      t.title = $('tIn').value.trim() || t.title; t.artist = $('aIn').value.trim(); t.album = $('alIn').value.trim();
      await DB.put('tracks', t); closeSheet(); render(); if (t.id === curId()) updateNow(); break;
    case 'rmFromList': {
      const p = S.lists.find(x => x.id === S.listId);
      if (p && t) { p.ids = p.ids.filter(x => x !== t.id); await saveList(p); }
      closeSheet(); render(); break;
    }
    case 'askDelete':
      if (!t) break;
      openSheet(`<h3>從手機刪除「${esc(t.title)}」？</h3><p>會從這個 app 和所有播放清單移除。「檔案」app 裡的原始檔不受影響。</p><div class="btns"><button class="pill soft" data-act="close">取消</button><button class="pill" data-act="delTrack">刪除</button></div>`);
      break;
    case 'delTrack': {
      if (!t) break;
      await removeTracks([t.id]);
      closeSheet(); render(); toast('已刪除。'); break;
    }
  }
});
// Delete songs from the phone and from every playlist, keeping the play queue sensible.
async function removeTracks(ids) {
  const gone = new Set(ids), cur = curId(), wasCur = gone.has(cur), wasPlaying = !audio.paused;
  const before = S.queue.slice(0, Math.max(0, S.qi)).filter(id => !gone.has(id)).length;
  S.queue = S.queue.filter(id => !gone.has(id)); S.order = S.order.filter(id => !gone.has(id));
  S.qi = wasCur ? Math.min(before, S.queue.length - 1) : S.queue.indexOf(cur);
  for (const id of ids) {
    await DB.del('audio', id); await DB.del('tracks', id);
    S.byId.delete(id); dropCover(id);
  }
  S.tracks = S.tracks.filter(x => !gone.has(x.id));
  for (const p of S.lists) if (p.ids.some(id => gone.has(id))) { p.ids = p.ids.filter(id => !gone.has(id)); await saveList(p); }
  if (wasCur) { if (S.queue.length) load(wasPlaying); else stopAll(); } else saveState();
}

/* ---------------- start ---------------- */
async function start(saved) {
  try {
    const [tracks, lists] = await Promise.all([DB.all('tracks'), DB.all('playlists')]);
    S.tracks = tracks; S.byId = new Map(tracks.map(t => [t.id, t]));
    S.lists = lists.sort((a, b) => a.created - b.created);
  } catch (e) {
    $('view').innerHTML = `<div class="empty">${I.disc}<h2>這個瀏覽器沒辦法存音樂</h2><p>請用 Safari 打開，而且不要用「私密瀏覽」。</p></div>`;
    return;
  }
  if (saved && typeof saved === 'object') { S.tab = saved.tab || 'songs'; S.listId = saved.listId || null; S.q = saved.q || ''; }
  const q = LS.get('queue', null);
  if (q && Array.isArray(q.queue)) {
    S.queue = q.queue.filter(id => S.byId.has(id)); S.order = (q.order || S.queue).filter(id => S.byId.has(id));
    S.qi = Math.min(Math.max(0, q.qi), S.queue.length - 1); S.from = q.from || '';
  }
  render(); showStorage();
  updateNow();
  if (S.tracks.length) navigator.storage?.persist?.().then(showStorage).catch(() => {});
  if (curId()) { $('cur').textContent = fmt(LS.get('pos', 0)); const t = S.byId.get(curId()); if (t?.duration) { const pct = LS.get('pos', 0) / t.duration * 100; $('seek').value = pct * 10; $('seek').style.setProperty('--p', pct + '%'); $('miniBar').style.width = pct + '%'; } }
}
applyTheme();
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
