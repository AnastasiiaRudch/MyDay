/* Content Factory — окремий модуль розділу «Блог».
   Google Drive — сховище відео (лише читання), Firestore — метадані й контент-план.
   Токени доступу живуть тільки в пам'яті сторінки. */
(() => {
'use strict';
const M = window.MD;
if (!M) return;
const {esc, svg, pl} = M;

const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const GIS_SRC = 'https://accounts.google.com/gsi/client';
const API = 'https://www.googleapis.com/drive/v3/';
const FOLDER_MIME = 'application/vnd.google-apps.folder';
const VIDEO_FIELDS = 'id,name,mimeType,size,createdTime,modifiedTime,thumbnailLink,webViewLink,parents,videoMediaMetadata,md5Checksum,trashed,shortcutDetails';
const SHORTCUT = 'application/vnd.google-apps.shortcut';
// поля, які належать Google Drive; синхронізація змінює тільки їх
const DRIVE_KEYS = ['originalFileName','mimeType','sizeBytes','durationMs','width','height','driveFolderId','driveFolderName','rootFolderIds','md5Checksum','driveCreatedAt','driveModifiedAt','availabilityStatus'];
const AV = {AVAILABLE:'доступне', OUTSIDE_CONNECTED_FOLDERS:'поза підключеними папками', TRASHED:'у кошику Drive', ACCESS_DENIED:'немає доступу', UNAVAILABLE:'недоступне', UNKNOWN:'невідомо'};
const PREP = {RAW:'сире', IN_PROGRESS:'в роботі', EDITING:'монтаж', READY:'готове', ARCHIVED:'в архіві'};
const TABS = [['dash','Огляд'],['lib','Відеотека'],['col','Колекції'],['cal','Календар'],['ideas','Ідеї'],['pub','Опубліковано'],['set','Налаштування']];

const C = {
  tab: (() => { try { return localStorage.getItem('kab:cf:tab') || 'set'; } catch { return 'set'; } })(),
  uid: null, unsub: [], listening: false,
  videos: new Map(), folders: new Map(), settings: {}, loaded: {v:false, f:false, s:false},
  token: null, exp: 0, tokenClient: null, gisReady: false, driveUser: null, authErr: '',
  thumbs: {},                // тимчасові thumbnailLink — лише в пам'яті
  sync: {running:false, msg:'', done:0, folders:0, err:'', last:null},
  browse: null,              // стан вікна вибору папок
  q: '', lim: 120, qT: null,
  autoT: null
};

/* ---------- утиліти ---------- */
const now = () => new Date().toISOString();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmtSize = b => !b ? '' : b > 1073741824 ? (b/1073741824).toFixed(1)+' ГБ' : b > 1048576 ? Math.round(b/1048576)+' МБ' : Math.max(1, Math.round(b/1024))+' КБ';
const fmtDur = ms => { if (!ms) return ''; const s = Math.round(ms/1000), m = Math.floor(s/60); return m >= 60 ? `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}` : `${m}:${String(s%60).padStart(2,'0')}`; };
const fmtWhen = iso => { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleString('uk-UA', {timeZone:'Asia/Jerusalem', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); };
const title = v => v.customTitle || String(v.originalFileName || 'Без назви').replace(/\.[a-z0-9]{2,4}$/i, '');
const driveUrl = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
const folderUrl = id => `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`;
const rerender = () => { if (M.isBlogCF()) M.safeRender(); };
const userDoc = () => M.FB.fs.collection('users').doc(C.uid);

/* ---------- Firestore: окремі документи, слухачі вмикаються лише в Content Factory ---------- */
function ensureListen() {
  const u = M.FB.user;
  if (!u || !M.FB.fs) return;
  if (C.listening && C.uid === u.uid) return;
  stopListen();
  C.uid = u.uid; C.listening = true;
  loadGis();   // заздалегідь, щоб кнопка «Підключити» відкривала вікно Google одразу
  const ud = userDoc();
  C.unsub.push(ud.collection('cfVideos').onSnapshot(s => {
    s.docChanges().forEach(ch => { if (ch.type === 'removed') C.videos.delete(ch.doc.id); else C.videos.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); });
    C.loaded.v = true; rerender();
  }, e => { C.authErr = 'Немає доступу до бази Content Factory — перевір правила Firestore'; rerender(); }));
  C.unsub.push(ud.collection('cfFolders').onSnapshot(s => {
    s.docChanges().forEach(ch => { if (ch.type === 'removed') C.folders.delete(ch.doc.id); else C.folders.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); });
    C.loaded.f = true; rerender();
  }, () => {}));
  C.unsub.push(ud.collection('cfSettings').doc('main').onSnapshot(s => { C.settings = s.exists ? s.data() : {}; C.loaded.s = true; rerender(); maybeAutoSync(); }, () => {}));
}
function stopListen() { C.unsub.forEach(f => { try { f(); } catch {} }); C.unsub = []; C.listening = false; C.videos.clear(); C.folders.clear(); C.settings = {}; C.loaded = {v:false, f:false, s:false}; }
const saveSettings = patch => userDoc().collection('cfSettings').doc('main').set({...patch, updatedAt: now()}, {merge: true});

/* ---------- Google: окремий дозвіл на читання Drive ---------- */
async function loadGis() {
  if (window.google && google.accounts && google.accounts.oauth2) return true;
  try { await M.loadJs(GIS_SRC); return !!(window.google && google.accounts && google.accounts.oauth2); } catch { return false; }
}
const tokenValid = () => C.token && Date.now() < C.exp - 60000;
// викликається одразу з натискання кнопки, без очікувань — інакше браузер (особливо Safari) блокує вікно Google
function requestToken(prompt) {
  return new Promise((ok, no) => {
    const cid = (C.settings.clientId || '').trim();
    if (!cid) return no(new Error('NO_CLIENT'));
    if (!(window.google && google.accounts && google.accounts.oauth2)) { loadGis(); return no(new Error('GIS')); }
    try {
      C.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: SCOPE, hint: (M.FB.user && M.FB.user.email) || undefined,
        callback: r => { if (r && r.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) { C.token = r.access_token; C.exp = Date.now() + (+r.expires_in || 3600) * 1000; C.authErr = ''; ok(); } else no(new Error(r && r.error || 'DENIED')); },
        error_callback: e => no(new Error(e && e.type || 'POPUP'))
      });
      C.tokenClient.requestAccessToken({prompt});
    } catch (e) { no(e); }
  });
}
async function connectDrive(first) {
  try {
    await requestToken(first ? 'consent' : '');
    const about = await api('about', {fields: 'user(displayName,emailAddress,photoLink)'});
    C.driveUser = about.user || null;
    await saveSettings({driveConnected: true, driveEmail: C.driveUser && C.driveUser.emailAddress || '', connectedAt: C.settings.connectedAt || now()});
    M.toast('Google Drive підключено');
    rerender();
    return true;
  } catch (e) {
    const m = String(e && e.message || e);
    C.authErr = m === 'NO_CLIENT' ? 'Спершу встав Client ID нижче' : m === 'GIS' ? 'Не вдалося завантажити бібліотеку Google — перевір інтернет' : /popup/i.test(m) ? 'Браузер заблокував вікно Google — дозволь спливні вікна для цього сайту й натисни ще раз' : /denied|access_denied/i.test(m) ? 'Доступ до Drive не надано' : 'Не вдалося підключити Google Drive';
    rerender();
    return false;
  }
}
async function disconnectDrive() {
  try { if (C.token && window.google && google.accounts) google.accounts.oauth2.revoke(C.token, () => {}); } catch {}
  C.token = null; C.exp = 0; C.driveUser = null; clearInterval(C.autoT);
  await saveSettings({driveConnected: false});
  M.toast('Google Drive відключено. Відео й контент-план збережено');
  rerender();
}

/* ---------- Drive API з повторами ---------- */
async function api(path, params, attempt = 0) {
  if (!tokenValid()) { const e = new Error('AUTH'); e.code = 401; throw e; }
  const url = API + path + (params ? '?' + new URLSearchParams(params) : '');
  let r;
  try { r = await fetch(url, {headers: {Authorization: 'Bearer ' + C.token}}); }
  catch (e) { if (attempt < 4) { await sleep(800 * 2 ** attempt); return api(path, params, attempt + 1); } const x = new Error('NETWORK'); x.code = 0; throw x; }
  if (r.ok) return r.json();
  let reason = '';
  try { const j = await r.json(); reason = (j.error && (j.error.errors || [])[0] || {}).reason || ''; } catch {}
  if ((r.status === 429 || r.status >= 500 || /rateLimit/i.test(reason)) && attempt < 5) { await sleep(1000 * 2 ** attempt + Math.random() * 400); return api(path, params, attempt + 1); }
  if (r.status === 401) { C.token = null; C.exp = 0; }
  const e = new Error(reason || ('HTTP ' + r.status)); e.code = r.status; throw e;
}
async function listAll(q, fields) {
  const out = []; let pageToken;
  do {
    const p = {q, fields: `nextPageToken,files(${fields})`, pageSize: '1000', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', spaces: 'drive'};
    if (pageToken) p.pageToken = pageToken;
    const j = await api('files', p);
    out.push(...(j.files || []));
    pageToken = j.nextPageToken;
  } while (pageToken);
  return out;
}
const qid = id => String(id).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/* ---------- синхронізація ---------- */
function driveFields(f, folderId, folderName, roots) {
  const vm = f.videoMediaMetadata || {};
  return {
    googleDriveFileId: f.id, originalFileName: f.name || '', mimeType: f.mimeType || '',
    sizeBytes: f.size ? +f.size : 0, durationMs: vm.durationMillis ? +vm.durationMillis : 0,
    width: vm.width || 0, height: vm.height || 0,
    driveFolderId: folderId, driveFolderName: folderName, rootFolderIds: [...roots].sort(),
    md5Checksum: f.md5Checksum || '', driveCreatedAt: f.createdTime || '', driveModifiedAt: f.modifiedTime || '',
    availabilityStatus: 'AVAILABLE'
  };
}
const sameDrive = (a, b) => DRIVE_KEYS.every(k => JSON.stringify(a[k] ?? null) === JSON.stringify(b[k] ?? null));

async function syncAll(manual) {
  if (C.sync.running) return M.toast('Синхронізація вже триває');
  if (!tokenValid()) { if (!manual || !await connectDrive(false)) { C.sync.err = 'Доступ до Google Drive завершився — натисни «Підключити знову»'; rerender(); return; } }
  const folders = [...C.folders.values()].filter(f => f.active !== false);
  if (!folders.length) return M.toast('Спершу підключи папку');
  C.sync = {running: true, msg: 'Читаю папки…', done: 0, folders: 0, err: '', last: C.sync.last};
  rerender();
  const ud = userDoc(), seen = new Map(), visited = new Set(), perRoot = {};
  let complete = true;
  for (const f of folders) {
    const rid = f.googleDriveFolderId || f.id;
    perRoot[rid] = 0;
    try {
      const meta = await api('files/' + encodeURIComponent(rid), {fields: 'id,name,trashed', supportsAllDrives: 'true'});
      if (meta.trashed) { complete = false; await ud.collection('cfFolders').doc(f.id).set({syncStatus: 'TRASHED', updatedAt: now()}, {merge: true}); continue; }
      if (meta.name && meta.name !== f.name) await ud.collection('cfFolders').doc(f.id).set({name: meta.name, updatedAt: now()}, {merge: true});
      const queue = [[rid, meta.name || f.name]];
      while (queue.length) {
        const [id, name] = queue.shift();
        if (visited.has(id + '|' + rid)) continue;
        visited.add(id + '|' + rid);
        C.sync.folders++; C.sync.msg = `Папка «${name}»…`; rerender();
        const kids = await listAll(`'${qid(id)}' in parents and trashed=false and (mimeType contains 'video/' or mimeType='${FOLDER_MIME}' or mimeType='${SHORTCUT}')`, VIDEO_FIELDS);
        const viaShortcut = [];
        for (const k of kids) {
          if (k.mimeType === SHORTCUT) {   // ярлик: папка → обходимо (з захистом від циклів), відео → беремо оригінал
            const sd = k.shortcutDetails || {};
            if (sd.targetMimeType === FOLDER_MIME && f.includeSubfolders !== false) queue.push([sd.targetId, k.name]);
            else if (String(sd.targetMimeType || '').startsWith('video/') && sd.targetId) viaShortcut.push(sd.targetId);
            continue;
          }
          if (k.mimeType === FOLDER_MIME) { if (f.includeSubfolders !== false) queue.push([k.id, k.name]); continue; }
          const prev = seen.get(k.id);
          if (prev) { prev.roots.add(rid); continue; }
          seen.set(k.id, {file: k, folderId: id, folderName: name, roots: new Set([rid])});
          perRoot[rid]++;
          if (k.thumbnailLink) C.thumbs[k.id] = k.thumbnailLink;
        }
        for (const tid of viaShortcut) {
          if (seen.has(tid)) { seen.get(tid).roots.add(rid); continue; }
          try { const t = await api('files/' + encodeURIComponent(tid), {fields: VIDEO_FIELDS, supportsAllDrives: 'true'}); if (!t.trashed) { seen.set(t.id, {file: t, folderId: id, folderName: name, roots: new Set([rid])}); perRoot[rid]++; if (t.thumbnailLink) C.thumbs[t.id] = t.thumbnailLink; } } catch {}
        }
      }
      let diag = null;
      if (!perRoot[rid]) {   // нічого не знайшли — подивимось, що взагалі лежить у папці, щоб пояснити чому
        try { const any = await api('files', {q: `'${qid(rid)}' in parents and trashed=false`, fields: 'files(mimeType)', pageSize: '200', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true'}); const t = {}; (any.files || []).forEach(x => { const k = x.mimeType === FOLDER_MIME ? 'папки' : x.mimeType === SHORTCUT ? 'ярлики' : (x.mimeType.split('/')[0] === 'image' ? 'фото' : x.mimeType.split('/').pop()); t[k] = (t[k] || 0) + 1; }); diag = {total: (any.files || []).length, types: t}; } catch {}
      }
      await ud.collection('cfFolders').doc(f.id).set({syncStatus: 'OK', lastSuccessfulSyncAt: now(), videoCount: perRoot[rid], foldersScanned: [...visited].filter(x => x.endsWith('|' + rid)).length, diag, updatedAt: now()}, {merge: true});
    } catch (e) {
      complete = false;
      if (e.code === 401) { C.sync = {...C.sync, running: false, err: 'Доступ до Google Drive завершився — натисни «Підключити знову»'}; rerender(); return; }
      C.sync.err = `Папка «${f.name}»: ${e.code === 404 ? 'не знайдена або немає доступу' : 'помилка ' + (e.message || '')}`;
      try { await ud.collection('cfFolders').doc(f.id).set({syncStatus: e.code === 404 ? 'ACCESS_DENIED' : 'ERROR', updatedAt: now()}, {merge: true}); } catch {}
    }
  }
  // запис тільки змінених або нових відео, пачками
  C.sync.msg = 'Зберігаю…'; rerender();
  const ops = [];
  for (const [id, x] of seen) {
    const d = driveFields(x.file, x.folderId, x.folderName, x.roots), old = C.videos.get(id);
    if (!old) ops.push([id, {...d, preparationStatus: 'RAW', favorite: false, archived: false, collectionIds: [], categoryIds: [], tagIds: [], notes: '', customTitle: '', importedAt: now(), createdAt: now(), lastSyncedAt: now(), updatedAt: now()}, false]);
    else if (!sameDrive(old, d)) ops.push([id, {...d, lastSyncedAt: now(), updatedAt: now()}, true]);
  }
  // статуси відео, яких не знайдено — лише після повної успішної синхронізації
  if (complete) {
    const missing = [...C.videos.values()].filter(v => !seen.has(v.id) && !['TRASHED','UNAVAILABLE'].includes(v.availabilityStatus));
    for (let i = 0; i < missing.length; i += 4) {
      await Promise.all(missing.slice(i, i + 4).map(async v => {
        let st = 'UNKNOWN';
        try { const m = await api('files/' + encodeURIComponent(v.id), {fields: 'id,trashed', supportsAllDrives: 'true'}); st = m.trashed ? 'TRASHED' : 'OUTSIDE_CONNECTED_FOLDERS'; }
        catch (e) { if (e.code === 401) return; st = e.code === 404 ? 'UNAVAILABLE' : e.code === 403 ? 'ACCESS_DENIED' : 'UNKNOWN'; }
        if (st !== v.availabilityStatus) ops.push([v.id, {availabilityStatus: st, updatedAt: now()}, true]);
      }));
    }
  }
  try {
    for (let i = 0; i < ops.length; i += 400) {
      const b = M.FB.fs.batch();
      for (const [id, data, merge] of ops.slice(i, i + 400)) b.set(ud.collection('cfVideos').doc(id), data, merge ? {merge: true} : {});
      await b.commit();
      C.sync.done = Math.min(ops.length, i + 400); C.sync.msg = `Збережено ${C.sync.done} з ${ops.length}`; rerender();
    }
    await saveSettings({lastSyncAt: now(), lastSyncComplete: complete});
  } catch (e) { C.sync.err = 'Не вдалося зберегти в Firebase — спробуй ще раз'; }
  const added = ops.filter(o => !o[2]).length;
  C.sync = {...C.sync, running: false, msg: '', last: {at: now(), found: seen.size, added, changed: ops.length - added, complete}};
  M.toast(`Синхронізовано: ${seen.size} ${pl(seen.size, ['відео','відео','відео'])}${added ? `, нових ${added}` : ''}`);
  rerender();
}
function maybeAutoSync() {
  if (!tokenValid() || C.sync.running || C.settings.autoSync === false) return;
  const last = C.settings.lastSyncAt ? Date.parse(C.settings.lastSyncAt) : 0, mins = +(C.settings.autoSyncMinutes || 15);
  if (Date.now() - last > mins * 60000 && C.folders.size) syncAll(false);
}

/* ---------- вибір папок у стилі кабінету ---------- */
async function browseOpen(id, name, push) {
  if (!tokenValid() && !await connectDrive(false)) return;
  const B = C.browse || (C.browse = {stack: [], items: [], loading: false, inc: true, err: ''});
  if (push === 'reset') B.stack = [];
  if (push !== 'back') B.stack.push({id, name});
  B.loading = true; B.err = ''; B.items = []; drawBrowse();
  try {
    const q = id === 'shared' ? `sharedWithMe and mimeType='${FOLDER_MIME}' and trashed=false` : `'${qid(id)}' in parents and mimeType='${FOLDER_MIME}' and trashed=false`;
    B.items = (await listAll(q, 'id,name')).sort((a, b) => a.name.localeCompare(b.name, 'uk'));
  } catch (e) { B.err = e.code === 401 ? 'Доступ завершився — підключи Drive знову' : 'Не вдалося прочитати папки'; }
  B.loading = false; drawBrowse();
}
function drawBrowse() {
  let el = document.getElementById('cfbrowse');
  const B = C.browse;
  if (!B) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cfbrowse'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Вибір папки Google Drive'); document.body.appendChild(el); }
  const cur = B.stack[B.stack.length - 1] || {id: 'root', name: 'Мій диск'}, isRoot = cur.id === 'root' || cur.id === 'shared';
  const already = C.folders.has(cur.id);
  el.innerHTML = `<div class="cf-mbox"><div class="cf-mh"><b>Обери папку з відео</b><span class="sp"></span><button class="ic" data-cfa="browseClose" aria-label="Закрити">×</button></div>
  <div class="cf-roots"><button class="${B.stack[0] && B.stack[0].id === 'root' ? 'on' : ''}" data-cfa="browseRoot" data-k="root">Мій диск</button><button class="${B.stack[0] && B.stack[0].id === 'shared' ? 'on' : ''}" data-cfa="browseRoot" data-k="shared">Доступні мені</button></div>
  <div class="cf-crumbs">${B.stack.map((s, i) => `<button data-cfa="browseTo" data-n="${i}">${esc(s.name)}</button>`).join('<span>›</span>')}</div>
  <div class="cf-flist">${B.loading ? '<p class="empty">Завантажую папки…</p>' : B.err ? `<p class="empty">${esc(B.err)}</p>` : B.items.length ? B.items.map(x => `<button class="cf-fi" data-cfa="browseIn" data-id="${esc(x.id)}" data-name="${esc(x.name)}"><span class="cf-fic">📁</span><span>${esc(x.name)}</span>${C.folders.has(x.id) ? '<em>підключена</em>' : ''}<span class="sp"></span>›</button>`).join('') : '<p class="empty">Тут немає вкладених папок</p>'}</div>
  <div class="cf-mf">${isRoot ? '<p class="hint" style="margin:0">Відкрий папку, щоб підключити її.</p>' : `<label class="cf-chk"><input type="checkbox" data-cfc="browseInc" ${B.inc ? 'checked' : ''}> разом із вкладеними папками</label><span class="sp"></span>${already ? '<span class="hint" style="margin:0">Ця папка вже підключена</span>' : `<button class="btn" data-cfa="browsePick">Підключити «${esc(cur.name)}»</button>`}`}</div></div>`;
}
async function pickFolder() {
  const B = C.browse, cur = B.stack[B.stack.length - 1];
  if (!cur || cur.id === 'root' || cur.id === 'shared') return;
  const path = B.stack.map(s => s.name).join(' / ');
  await userDoc().collection('cfFolders').doc(cur.id).set({googleDriveFolderId: cur.id, name: cur.name, path, includeSubfolders: !!B.inc, active: true, syncStatus: 'IDLE', lastSuccessfulSyncAt: null, videoCount: 0, createdAt: now(), updatedAt: now()}, {merge: true});
  C.browse = null; drawBrowse();
  M.toast(`Папку «${cur.name}» підключено — шукаю відео`);
  setTimeout(() => syncAll(true), 300);
}

/* ---------- вигляд ---------- */
function gate() {
  if (window.claude || !M.FBH) return `<div class="card cf-empty"><div class="cf-ill">🎬</div><h3>Content Factory працює на сайті</h3><p>Тут, в артефакті, немає доступу до Firebase і Google Drive. Відкрий кабінет на GitHub Pages.</p></div>`;
  if (!M.FB.user) return `<div class="card cf-empty"><div class="cf-ill">🔐</div><h3>Увійди через Google</h3><p>Content Factory зберігає відеотеку й контент-план у твоєму акаунті Firebase.</p><button class="btn" data-a="fbIn">Увійти через Google</button></div>`;
  return '';
}
function view() {
  const g = gate(); if (g) return heroCF() + g;
  ensureListen();
  const body = C.tab === 'set' ? setView() : C.tab === 'lib' ? libView() : C.tab === 'dash' ? dashView() : soon();
  return heroCF() + `<div class="ltabs cf-tabs">${TABS.map(([k, n]) => `<button class="${C.tab === k ? 'on' : ''}" data-cfa="tab" data-k="${k}">${n}</button>`).join('')}</div>` + syncBar() + body;
}
function heroCF() {
  const vids = [...C.videos.values()].filter(v => !v.archived);
  return M.hero('<i>(05)</i> Блог', 'Відеостудія', 'Відео з Google Drive, колекції й календар публікацій', [[vids.length, 'відео'], [vids.filter(v => v.preparationStatus === 'READY').length, 'готових'], [C.folders.size, pl(C.folders.size, ['папка','папки','папок'])]], 'Content Factory');
}
function syncBar() {
  const s = C.sync;
  if (s.running) return `<div class="cf-sync on"><span class="cf-spin"></span><b>Синхронізація</b><span>${esc(s.msg)}</span><span class="sp"></span><small>папок: ${s.folders}</small></div>`;
  if (s.err) return `<div class="cf-sync err"><b>⚠️</b><span>${esc(s.err)}</span><span class="sp"></span><button class="btn sm" data-cfa="reconnect">Підключити знову</button><button class="ic" data-cfa="errX" aria-label="Закрити">×</button></div>`;
  if (C.settings.driveConnected && !tokenValid() && C.tab !== 'set') return `<div class="cf-sync"><span>Щоб шукати нові відео, підключи Google Drive на цій сторінці.</span><span class="sp"></span><button class="btn sm" data-cfa="reconnect">Підключити</button></div>`;
  return '';
}
function soon() {
  const map = {col: 'Колекції, категорії й теги — етап 3', cal: 'Великий календар публікацій з перетягуванням — етапи 5–6', ideas: 'Ідеї зі сценаріями й промптами (спільні з банком ідей Блогу) — етап 8', pub: 'Історія опублікованого — етап 7'};
  return `<div class="card cf-empty"><div class="cf-ill">🛠️</div><h3>Скоро</h3><p>${map[C.tab] || ''}</p></div>`;
}
function dashView() {
  const vids = [...C.videos.values()].filter(v => !v.archived), miss = vids.filter(v => v.availabilityStatus && v.availabilityStatus !== 'AVAILABLE').length;
  const recent = vids.slice().sort((a, b) => String(b.importedAt).localeCompare(String(a.importedAt))).slice(0, 8);
  return `<div class="g2"><div class="card"><div class="ch"><span class="eb"><i>(01)</i> Відеотека</span></div><div class="cf-kpis">
  <div><b>${vids.length}</b><span>усього</span></div><div><b>${vids.filter(v => v.preparationStatus === 'READY').length}</b><span>готових</span></div><div><b>${vids.filter(v => ['IN_PROGRESS','EDITING'].includes(v.preparationStatus)).length}</b><span>в роботі</span></div><div><b>${miss}</b><span>недоступних</span></div></div>
  <p class="hint">Остання синхронізація: ${fmtWhen(C.settings.lastSyncAt)}. Публікації й календар зʼявляться на наступних етапах.</p></div>
  <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Нещодавно додані</span><span class="sp"></span><button class="btn gh sm" data-cfa="tab" data-k="lib">Уся відеотека</button></div>
  ${recent.length ? `<div class="cf-mini">${recent.map(cardMini).join('')}</div>` : '<p class="empty">Ще немає відео — підключи папку в Налаштуваннях.</p>'}</div></div>`;
}
const thumbHtml = v => { const t = C.thumbs[v.id]; return t ? `<img src="${esc(t)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-cferr="1">` : `<span class="cf-ph">🎬</span>`; };
const cardMini = v => `<a class="cf-mc" href="${driveUrl(v.id)}" target="_blank" rel="noopener"><div class="cf-th">${thumbHtml(v)}</div><small>${esc(title(v))}</small></a>`;
function libView() {
  if (!C.loaded.v) return `<div class="card"><div class="cf-grid">${'<div class="cf-card sk"><div class="cf-th"></div><div class="cf-sk"></div></div>'.repeat(8)}</div></div>`;
  const q = C.q.trim().toLowerCase();
  let vids = [...C.videos.values()].filter(v => !v.archived);
  if (q) vids = vids.filter(v => [v.customTitle, v.originalFileName, v.driveFolderName, v.notes].some(x => String(x || '').toLowerCase().includes(q)));
  vids.sort((a, b) => String(b.driveCreatedAt || b.importedAt).localeCompare(String(a.driveCreatedAt || a.importedAt)));
  const shown = vids.slice(0, C.lim);
  if (!C.videos.size) return `<div class="card cf-empty"><div class="cf-ill">📂</div><h3>Відеотека порожня</h3><p>Підключи Google Drive і папку з відео — вони зʼявляться тут.</p><button class="btn" data-cfa="tab" data-k="set">До налаштувань</button></div>`;
  return `<div class="card"><div class="cf-tool"><input class="in" data-cfi="q" value="${esc(C.q)}" placeholder="Пошук: назва, папка, нотатки" aria-label="Пошук відео"><span class="cf-cnt">${vids.length} ${pl(vids.length, ['відео','відео','відео'])}</span>${tokenValid() ? `<button class="btn gh sm" data-cfa="sync">↻ Синхронізувати</button>` : ''}</div>
  ${!Object.keys(C.thumbs).length && C.videos.size ? '<p class="hint" style="margin:0 0 10px">Мініатюри підтягуються з Google Drive під час синхронізації — підключи Drive, щоб їх побачити.</p>' : ''}
  ${shown.length ? `<div class="cf-grid">${shown.map(card).join('')}</div>` : `<p class="empty">Нічого не знайдено за «${esc(C.q)}». <button class="btn gh sm" data-cfa="qClear">Скинути пошук</button></p>`}
  ${vids.length > C.lim ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gh" data-cfa="more">Показати ще ${Math.min(120, vids.length - C.lim)}</button></div>` : ''}</div>`;
}
function card(v) {
  const av = v.availabilityStatus || 'UNKNOWN', vert = v.height && v.width ? v.height >= v.width : true;
  return `<article class="cf-card ${av !== 'AVAILABLE' ? 'miss' : ''}"><a class="cf-th ${vert ? '' : 'wide'}" href="${driveUrl(v.id)}" target="_blank" rel="noopener" aria-label="Відкрити «${esc(title(v))}» у Google Drive">${thumbHtml(v)}<span class="cf-play">▶</span>${v.durationMs ? `<span class="cf-dur">${fmtDur(v.durationMs)}</span>` : ''}</a>
  <div class="cf-ci"><b title="${esc(v.originalFileName)}">${esc(title(v))}</b><small>📁 ${esc(v.driveFolderName || '')}${v.sizeBytes ? ' · ' + fmtSize(v.sizeBytes) : ''}</small>
  <div class="cf-badges"><em class="cf-st ${v.preparationStatus || 'RAW'}">${PREP[v.preparationStatus] || 'сире'}</em>${av !== 'AVAILABLE' ? `<em class="cf-av">${AV[av] || av}</em>` : ''}</div></div></article>`;
}
function setView() {
  const s = C.settings, conn = tokenValid(), folders = [...C.folders.values()].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const total = [...C.videos.values()].filter(v => v.availabilityStatus === 'AVAILABLE').length;
  return `<div class="card cf-drive"><div class="ch"><span class="eb"><i>(01)</i> Google Drive</span><span class="sp"></span><span class="cf-pill ${conn ? 'ok' : s.driveConnected ? 'wait' : ''}">${conn ? 'підключено' : s.driveConnected ? 'потрібно оновити доступ' : 'не підключено'}</span></div>
  <div class="cf-dhead"><div class="cf-dlogo">${driveLogo()}</div><div><b>${conn && C.driveUser ? esc(C.driveUser.emailAddress) : s.driveEmail ? esc(s.driveEmail) : 'Сховище твоїх відео'}</b>
  <p class="hint" style="margin:2px 0 0">Кабінет лише читає відео з папок, які ти підключиш. Нічого не видаляє, не перейменовує й не переміщує на Drive. Доступ діє, поки відкрита сторінка, і зберігається тільки в памʼяті браузера.</p></div></div>
  ${!s.clientId ? clientIdForm() : ''}
  ${C.authErr ? `<p class="cf-err">${esc(C.authErr)}</p>` : ''}
  <div class="row" style="margin-top:12px;flex-wrap:wrap">${s.clientId ? (conn ? `<button class="btn" data-cfa="addFolder">＋ Додати папку</button><button class="btn gh" data-cfa="sync" ${C.sync.running ? 'disabled' : ''}>Синхронізувати зараз</button><button class="btn gh" data-cfa="reconnect">Підключити знову</button><button class="btn gh" data-cfa="disconnect">Відключити</button>` : `<button class="btn" data-cfa="connect">${s.driveConnected ? 'Підключити знову' : 'Підключити Google Drive'}</button>${s.driveConnected ? '<button class="btn gh" data-cfa="disconnect">Відключити</button>' : ''}`) : ''}</div>
  <div class="cf-meta"><span>Відео знайдено: <b>${total}</b></span><span>Остання синхронізація: <b>${fmtWhen(s.lastSyncAt)}</b>${s.lastSyncAt && s.lastSyncComplete === false ? ' (неповна)' : ''}</span></div></div>
  <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Підключені папки</span><span class="sp"></span>${conn ? '<button class="btn gh sm" data-cfa="addFolder">＋ Папка</button>' : ''}</div>
  ${folders.length ? `<ul class="list cf-fl">${folders.map(folderRow).join('')}</ul>` : '<p class="empty">Ще немає папок. Підключи Drive і натисни «Додати папку».</p>'}
  <p class="hint">Вимкнення папки прибирає її лише з кабінету — на Google Drive вона лишається. Відео з неї не видаляються з відеотеки, а позначаються як «поза підключеними папками».</p></div>
  <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Автосинхронізація</span></div>
  <div class="row" style="flex-wrap:wrap"><label class="cf-chk"><input type="checkbox" data-cfc="auto" ${s.autoSync !== false ? 'checked' : ''}> шукати нові відео, коли відкриваю Content Factory</label>
  <label class="cf-chk">кожні <select data-cfc="autoMin">${[5,15,30,60].map(m => `<option value="${m}" ${(+(s.autoSyncMinutes || 15)) === m ? 'selected' : ''}>${m} хв</option>`).join('')}</select></label></div>
  <p class="hint">Без окремого сервера кабінет не стежить за Drive у фоні: нові відео зʼявляються, коли Content Factory відкритий.</p></div>
  ${s.clientId ? `<details class="cf-adv"><summary>Технічне: Client ID</summary><p class="hint">${esc(s.clientId)}</p><button class="btn gh sm" data-cfa="clientReset">Змінити Client ID</button></details>` : ''}`;
}
function clientIdForm() {
  return `<div class="cf-cid"><p><b>Один крок перед підключенням.</b> Встав <b>Client ID</b> з Google Cloud Console (проєкт myday-a8f3f → APIs &amp; Services → Credentials → «Web client»). Він не секретний.</p>
  <div class="row"><input class="in" id="cf-cid" placeholder="123456789-xxxx.apps.googleusercontent.com" aria-label="Client ID"><button class="btn" data-cfa="clientSave">Зберегти</button></div></div>`;
}
function folderRow(f) {
  const st = {OK: 'синхронізовано', IDLE: 'очікує', ERROR: 'помилка', ACCESS_DENIED: 'немає доступу', TRASHED: 'у кошику Drive'}[f.syncStatus] || '—';
  return `<li class="trow cf-frow ${f.active === false ? 'off' : ''}"><span class="cf-fic">📁</span><div class="tt"><span>${esc(f.name)}</span><small>${esc(f.path || '')}</small>
  <small>${f.active === false ? 'вимкнена' : st} · ${f.videoCount || 0} відео${f.foldersScanned ? ` · переглянуто папок: ${f.foldersScanned}` : ''} · ${fmtWhen(f.lastSuccessfulSyncAt)}</small>
  ${f.syncStatus === 'OK' && !f.videoCount && f.diag ? `<small class="cf-diag">Відео не знайдено. ${f.diag.total ? 'У папці: ' + Object.entries(f.diag.types).map(([k, n]) => `${k} — ${n}`).join(', ') + '.' : 'Папка порожня.'} ${f.includeSubfolders === false && f.diag.types && f.diag.types['папки'] ? 'Увімкни «вкладені», щоб шукати в підпапках.' : ''}</small>` : ''}</div>
  <label class="cf-chk" title="Шукати відео й у вкладених папках"><input type="checkbox" data-cfc="inc" data-id="${esc(f.id)}" ${f.includeSubfolders !== false ? 'checked' : ''}> вкладені</label>
  <a class="ic" href="${folderUrl(f.googleDriveFolderId || f.id)}" target="_blank" rel="noopener" title="Відкрити в Google Drive" aria-label="Відкрити в Google Drive">↗</a>
  <button class="btn gh sm" data-cfa="toggleFolder" data-id="${esc(f.id)}">${f.active === false ? 'Увімкнути' : 'Вимкнути'}</button></li>`;
}
const driveLogo = () => `<svg viewBox="0 0 87.3 78" width="40" height="36" aria-hidden="true"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></svg>`;

/* ---------- події (власні атрибути, щоб не змішуватися з рештою кабінету) ---------- */
const ACT = {
  tab: b => { C.tab = b.dataset.k; try { localStorage.setItem('kab:cf:tab', C.tab); } catch {} M.render(); },
  connect: () => connectDrive(!C.settings.driveConnected),
  reconnect: () => { C.sync.err = ''; connectDrive(false); },
  disconnect: () => disconnectDrive(),
  sync: () => syncAll(true),
  errX: () => { C.sync.err = ''; rerender(); },
  addFolder: () => { C.browse = {stack: [], items: [], loading: false, inc: true, err: ''}; browseOpen('root', 'Мій диск', 'reset'); },
  browseClose: () => { C.browse = null; drawBrowse(); },
  browseRoot: b => browseOpen(b.dataset.k, b.dataset.k === 'root' ? 'Мій диск' : 'Доступні мені', 'reset'),
  browseIn: b => browseOpen(b.dataset.id, b.dataset.name),
  browseTo: b => { const n = +b.dataset.n, B = C.browse; B.stack = B.stack.slice(0, n + 1); const cur = B.stack[n]; browseOpen(cur.id, cur.name, 'back'); },
  browsePick: () => pickFolder(),
  toggleFolder: b => { const f = C.folders.get(b.dataset.id); if (f) userDoc().collection('cfFolders').doc(f.id).set({active: f.active === false, updatedAt: now()}, {merge: true}); },
  clientSave: () => { const v = (document.getElementById('cf-cid').value || '').trim(); if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return M.toast('Client ID має закінчуватися на .apps.googleusercontent.com'); saveSettings({clientId: v}).then(() => M.toast('Client ID збережено')); },
  clientReset: () => saveSettings({clientId: ''}),
  more: () => { C.lim += 120; M.render(); },
  qClear: () => { C.q = ''; M.render(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-cfa]');
  if (b && ACT[b.dataset.cfa]) { e.preventDefault(); ACT[b.dataset.cfa](b); }
  else if (C.browse && e.target.id === 'cfbrowse') { C.browse = null; drawBrowse(); }
});
document.addEventListener('change', e => {
  const i = e.target; if (!i.dataset || !i.dataset.cfc) return;
  const k = i.dataset.cfc;
  if (k === 'browseInc' && C.browse) C.browse.inc = i.checked;
  if (k === 'inc') userDoc().collection('cfFolders').doc(i.dataset.id).set({includeSubfolders: i.checked, updatedAt: now()}, {merge: true});
  if (k === 'auto') saveSettings({autoSync: i.checked});
  if (k === 'autoMin') saveSettings({autoSyncMinutes: +i.value});
});
document.addEventListener('input', e => {
  const i = e.target; if (!i.dataset || i.dataset.cfi !== 'q') return;
  C.q = i.value; clearTimeout(C.qT);
  C.qT = setTimeout(() => { const p = i.selectionStart; C.lim = 120; M.render(); const n = document.querySelector('[data-cfi=q]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && C.browse) { C.browse = null; drawBrowse(); } });
// мініатюра, що не завантажилась (протермінований thumbnailLink) → заглушка
document.addEventListener('error', e => { const t = e.target; if (t && t.dataset && t.dataset.cferr) { t.replaceWith(Object.assign(document.createElement('span'), {className: 'cf-ph', textContent: '🎬'})); } }, true);
// повернення на вкладку — тихо перевірити нові відео, якщо дані застаріли
document.addEventListener('visibilitychange', () => { if (!document.hidden && M.isBlogCF()) maybeAutoSync(); });
setInterval(() => { if (M.isBlogCF()) maybeAutoSync(); }, 60000);

window.CF = {view, _state: C};
if (M.isBlogCF()) M.render();
})();
