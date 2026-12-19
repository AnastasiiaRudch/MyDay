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
const PREP_DEF = [['RAW','сире'], ['IN_PROGRESS','в роботі'], ['EDITING','монтаж'], ['READY','готове'], ['ARCHIVED','в архіві']];
const PREP = Object.fromEntries(PREP_DEF);   // перебудовується з налаштувань (свої назви, порядок, нові статуси)
const PREP_FIXED = ['RAW', 'READY'];          // на них спираються автоматичні категорії — не видаляються
function applyPrep() {
  const list = Array.isArray(C.settings.statuses) && C.settings.statuses.length ? C.settings.statuses : PREP_DEF.map(([id, name]) => ({id, name}));
  Object.keys(PREP).forEach(k => delete PREP[k]);
  for (const x of list) if (x && x.id) PREP[x.id] = x.name || x.id;
  for (const k of PREP_FIXED) if (!(k in PREP)) PREP[k] = Object.fromEntries(PREP_DEF)[k];
}
const prepList = () => Object.entries(PREP).map(([id, name]) => ({id, name}));
const savePrep = list => { C.settings.statuses = list; applyPrep(); return saveSettings({statuses: list}); };
// У кабінеті: «Категорії» = cfCollections (свої категорії, з вкладеністю); «Колекції» = папки Google Drive. cfCategories показуються як «мітки».
const LBL = {col: ['cfCollections', 'collectionIds', 'категорія'], cat: ['cfCategories', 'categoryIds', 'мітка'], tag: ['cfTags', 'tagIds', 'тег']};
const COLC = ['#386641','#a8c256','#c29979','#c33149','#a22522','#e8a0b4','#f3d9b1','#5b8cc9','#8e6cc2','#e89a3c','#4fa3a5','#6b6b6b'];
const TABS = [['dash','Огляд'],['lib','Відеотека'],['fold','Колекції'],['col','Категорії'],['cal','Календар'],['ideas','Ідеї'],['pub','Опубліковано'],['set','Налаштування']];

const C = {
  tab: (() => { try { return localStorage.getItem('kab:cf:tab') || 'set'; } catch { return 'set'; } })(),
  uid: null, unsub: [], listening: false,
  videos: new Map(), folders: new Map(), settings: {}, loaded: {v:false, f:false, s:false},
  token: null, exp: 0, tokenClient: null, gisReady: false, driveUser: null, authErr: '',
  thumbs: {},                // тимчасові thumbnailLink — лише в пам'яті
  sync: {running:false, msg:'', done:0, folders:0, err:'', last:null},
  browse: null,              // стан вікна вибору папок
  q: '', lim: 120, qT: null,
  f: {prep: [], fav: false, av: 'all', ori: 'all', folder: [], dur: 'all', added: 'all', arch: false, col: [], cat: '', tag: [], smart: []}, qf: null,
  sort: 'new', menu: null, modal: null, blob: null, fOpen: false,
  cols: new Map(), cats: new Map(), tags: new Map(), plats: new Map(), accs: new Map(), acc: null, pubs: new Map(), pub: null,
  calMode: (() => { try { return localStorage.getItem('kab:cf:cal') || (innerWidth < 760 ? 'list' : 'month'); } catch { return 'month'; } })(),
  calSel: 'all', calQ: '', calLim: 150, calThumbs: (() => { try { return localStorage.getItem('kab:cf:calth') === '1'; } catch { return false; } })(), calCancel: false, calFull: false,
  colSel: 'all', lm: null, sel: null, bm: null,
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
const rerender = () => { if (M.isBlogCF()) M.safeRender(); if (C.modal && document.getElementById('cfmodal') && (C.modal.type === 'det' ? !document.querySelector('#cfmodal :focus') : !document.querySelector('#cfmodal iframe,#cfmodal video'))) drawModal(); };
const userDoc = () => M.FB.fs.collection('users').doc(C.uid || gUid);

/* ---------- Firestore: окремі документи, слухачі вмикаються лише в Content Factory ---------- */
function ensureListen() {
  const u = M.FB.user;
  if (!u || !M.FB.fs) return;
  if (C.listening && C.uid === u.uid) return;
  stopListen();
  C.uid = u.uid; C.listening = true;
  restoreToken(); swInit();
  if (!isPhone()) loadGis();   // заздалегідь, щоб кнопка «Підключити» відкривала вікно Google одразу
  const ud = userDoc();
  C.unsub.push(ud.collection('cfVideos').onSnapshot(s => {
    dSnap++; s.docChanges().forEach(ch => { if (ch.type === 'removed') C.videos.delete(ch.doc.id); else C.videos.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); });
    C.loaded.v = true; rerender();
  }, e => { C.authErr = 'Немає доступу до бази Content Factory — перевір правила Firestore'; rerender(); }));
  C.unsub.push(ud.collection('cfFolders').onSnapshot(s => {
    s.docChanges().forEach(ch => { if (ch.type === 'removed') C.folders.delete(ch.doc.id); else C.folders.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); });
    C.loaded.f = true; rerender();
  }, () => {}));
  for (const [k, [coll]] of Object.entries(LBL)) {
    const map = k === 'col' ? C.cols : k === 'cat' ? C.cats : C.tags;
    C.unsub.push(ud.collection(coll).onSnapshot(s => { s.docChanges().forEach(ch => { if (ch.type === 'removed') map.delete(ch.doc.id); else map.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); }); rerender(); }, () => {}));
  }
  C.unsub.push(ud.collection('cfSettings').doc('main').onSnapshot(s => { C.settings = s.exists ? s.data() : {}; applyPrep(); C.loaded.s = true; rerender(); maybeAutoSync(); }, () => {}));
}
function stopListen() { C.unsub.forEach(f => { try { f(); } catch {} }); C.unsub = []; C.listening = false; C.videos.clear(); C.folders.clear(); C.cols.clear(); C.cats.clear(); C.tags.clear(); C.settings = {}; C.loaded = {v:false, f:false, s:false}; }
const saveSettings = patch => userDoc().collection('cfSettings').doc('main').set({...patch, updatedAt: now()}, {merge: true});

/* ---------- Google: окремий дозвіл на читання Drive ---------- */
async function loadGis() {
  if (window.google && google.accounts && google.accounts.oauth2) return true;
  try { await M.loadJs(GIS_SRC); return !!(window.google && google.accounts && google.accounts.oauth2); } catch { return false; }
}
const tokenValid = () => C.token && Date.now() < C.exp - 60000;
// Токен живе максимум годину. Щоб він не губився при оновленні сторінки, тримаємо його в sessionStorage
// (не localStorage і не Firestore): він зникає разом із вкладкою і привʼязаний до акаунта Firebase.
const TK = 'cf:tok';
function keepToken() { try { if (C.token) sessionStorage.setItem(TK, JSON.stringify({t: C.token, e: C.exp, u: M.FB.user && M.FB.user.uid})); else sessionStorage.removeItem(TK); } catch {} }
function restoreToken() { try { const x = JSON.parse(sessionStorage.getItem(TK) || 'null'); if (x && x.t && x.e > Date.now() + 60000 && M.FB.user && (x.u === M.FB.user.uid || x.u === '*')) { C.token = x.t; C.exp = x.e; if (x.u === '*') keepToken(); } } catch {} }
// Тихе оновлення: Google дозволяє відкрити своє вікно лише у відповідь на дію людини,
// тому, коли доступ закінчився або закінчується, оновлюємо його при першому ж натисканні в Content Factory.
let silentBusy = false;
function silentRefresh() {
  return;   // доступ до Drive запитується лише кнопками «Синхронізувати» / «Підключити» / «Програти тут»
  if (silentBusy || !C.settings.driveConnected || !C.settings.clientId) return;
  if (C.token && Date.now() < C.exp - 10 * 60000) return;
  silentBusy = true;
  requestToken('').then(() => { C.sync.err = ''; rerender(); maybeAutoSync(); }).catch(() => {}).finally(() => { silentBusy = false; });
}
/* --- телефон і планшет: відео грає в плеєрі кабінету (вбудований плеєр Google там не бачить вхід через обмеження cookie) ---
   У браузері доступ береться маленьким вікном Google; у застосунку з початкового екрана вікна не працюють,
   тому там — перехід на сторінку Google і назад (адреса повернення має бути додана в Google Cloud Console). */
const homeApp = () => navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const redirUri = () => location.origin + location.pathname.replace(/index\.html$/, '').replace(/([^/])$/, '$1/');
function redirectAuth(videoId) {
  const cid = (C.settings.clientId || '').trim();
  if (!cid) return M.toast('Спершу підключи Google Drive на комп\'ютері');
  try { sessionStorage.setItem('cf:pend', videoId || ''); } catch {}
  const q = new URLSearchParams({client_id: cid, redirect_uri: redirUri(), response_type: 'token', scope: SCOPE, include_granted_scopes: 'true', state: 'cfplay'});
  if (M.FB.user && M.FB.user.email) q.set('login_hint', M.FB.user.email);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + q);
}
function playPhone(id) {
  const go = () => { if (swUsable()) { C.modal = {type: 'play', id}; drawModal(); } else playHere(id); };
  if (tokenValid()) return go();
  if (homeApp()) return redirectAuth(id);
  if (!(window.google && google.accounts && google.accounts.oauth2)) { loadGis(); return M.toast('Секунду — готую вхід Google. Натисни ще раз'); }
  requestToken('').then(go).catch(e => M.toast(/POPUP|popup/.test(e && e.message || '') ? 'Браузер не відкрив вікно Google — дозволь спливні вікна або спробуй ще раз' : 'Доступ не надано'));
}
// повернулись зі сторінки Google: відкриваємо відео, яке хотіли подивитися
(function pendPlay() {
  let n = 0;
  const t = setInterval(() => {
    let pend = '', err = '';
    try { pend = sessionStorage.getItem('cf:pend') || ''; err = sessionStorage.getItem('cf:autherr') || ''; } catch {}
    if (err) { try { sessionStorage.removeItem('cf:autherr'); sessionStorage.removeItem('cf:pend'); } catch {} clearInterval(t); M.toast(err === 'access_denied' ? 'Доступ не надано' : 'Google не дав доступ (' + err + ')'); return; }
    if (!pend || ++n > 160) { clearInterval(t); return; }
    if (!C.token && M.FB.user) restoreToken();
    if (tokenValid() && C.videos.get(pend)) { clearInterval(t); try { sessionStorage.removeItem('cf:pend'); } catch {} C.modal = {type: 'play', id: pend}; if (swUsable()) drawModal(); else playHere(pend); }
  }, 250);
})();
// викликається одразу з натискання кнопки, без очікувань — інакше браузер (особливо Safari) блокує вікно Google
function requestToken(prompt) {
  return new Promise((ok, no) => {
    const cid = (C.settings.clientId || '').trim();
    if (!cid) return no(new Error('NO_CLIENT'));
    if (!(window.google && google.accounts && google.accounts.oauth2)) { loadGis(); return no(new Error('GIS')); }
    try {
      C.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: SCOPE, hint: (M.FB.user && M.FB.user.email) || undefined,
        callback: r => { if (r && r.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) { C.token = r.access_token; C.exp = Date.now() + (+r.expires_in || 3600) * 1000; C.authErr = ''; keepToken(); swToken(); ok(); setTimeout(() => document.querySelectorAll('[data-th]').forEach(p => thumbWant(p.dataset.th)), 50); } else no(new Error(r && r.error || 'DENIED')); },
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
  C.token = null; C.exp = 0; C.driveUser = null; keepToken(); clearInterval(C.autoT);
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
  if (r.status === 401) { C.token = null; C.exp = 0; keepToken(); }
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


/* ---------- потокове відео через service worker (cf-sw.js) ---------- */
let SWR = null;
const swUsable = () => !!(SWR && SWR !== 'off' && navigator.serviceWorker && navigator.serviceWorker.controller);
function swInit() {
  if (SWR || !('serviceWorker' in navigator) || window.claude || !M.FBH) return;
  // на телефоні плеєр кабінету не потрібен — прибираємо фонового помічника, щоб не займав памʼять
  // на телефоні й планшеті помічник теж потрібен: через нього відео грає одразу, частинами, без очікування повного завантаження
  SWR = 'pending';
  navigator.serviceWorker.register('cf-sw.js', {scope: './'}).then(r => { SWR = r; navigator.serviceWorker.addEventListener('controllerchange', () => swToken()); swToken(); }).catch(() => { SWR = null; });
}
// service worker просить ключ, коли його перезапустив браузер
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => {
  if (!e.data || !e.data.cfNeedToken || !e.ports || !e.ports[0]) return;
  const port = e.ports[0], t0 = Date.now();
  (function wait() { if (tokenValid() || Date.now() - t0 > 8000) port.postMessage({cfToken: tokenValid() ? C.token : null}); else setTimeout(wait, 250); })();
});
function swToken() {
  return new Promise(ok => {
    const ctl = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (!ctl) return ok(false);
    const ch = new MessageChannel(); let done = false;
    ch.port1.onmessage = () => { done = true; ok(true); };
    ctl.postMessage({cfToken: tokenValid() ? C.token : null}, [ch.port2]);
    setTimeout(() => { if (!done) ok(false); }, 600);
  });
}
const streamUrl = v => `__cf/video/${encodeURIComponent(v.id)}?s=${v.sizeBytes || 0}`;

// Кадр з відео як мініатюра — коли Drive ще не зробив свою
let frameBusy = 0; const frameQ = [];
function frameThumb(v) {
  return new Promise(ok => {
    const run = async () => {
      frameBusy++;
      const vid = document.createElement('video');
      let fin = false; const end = blob => { if (fin) return; fin = true; clearTimeout(to); vid.removeAttribute('src'); vid.load(); frameBusy--; if (frameQ.length) frameQ.shift()(); ok(blob); };
      const to = setTimeout(() => end(null), 25000);
      vid.muted = true; vid.playsInline = true; vid.preload = 'metadata'; vid.crossOrigin = 'anonymous';
      vid.onerror = () => end(null);
      vid.onloadedmetadata = () => { vid.currentTime = Math.min(0.3, (vid.duration || 1) * 0.1); };   // кадр з самого початку — вантажиться найменше
      vid.onseeked = () => { try { const w = 360, h = Math.round(w * (vid.videoHeight || 640) / (vid.videoWidth || 360)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(vid, 0, 0, w, h); cv.toBlob(b => end(b), 'image/jpeg', 0.78); } catch { end(null); } };
      await swToken(); vid.src = streamUrl(v);
    };
    if (frameBusy < 1) run(); else frameQ.push(run);
  });
}

// ⚠️ НЕ ПРАЦЮЄ на реальних відео (16.12.2026: підготувалось лише перше прев'ю, решта ні). За замовчуванням вимкнено.
// TODO: знайти робочий варіант миттєвого прев'ю при наведенні (див. README → «TODO»).
// Короткі прев'ю для наведення: один раз записуємо перші ~3 с у маленький ролик (≈180 px)
// і тримаємо в кеші браузера. Далі при наведенні він грає миттєво, без звернення до Drive.
// Оригінали на Drive не змінюються й не копіюються туди; кеш живе лише в цьому браузері.
const PCACHE = 'cf-prev-v1', PREV_SEC = 3, prevUrl = {}, prevQ = [], prevIn = new Set(), prevBad = new Set(), prevDone = new Set();
let prevBusy = false, prevT = null;
const prevKey = v => `prev/${v.id}?m=${encodeURIComponent(v.driveModifiedAt || v.sizeBytes || '')}`;
const canHover = () => !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
const recMime = () => { if (!window.MediaRecorder) return ''; for (const t of ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']) { try { if (MediaRecorder.isTypeSupported(t)) return t; } catch {} } return ''; };
const prevOn = () => C.settings.hoverPreview !== false && canHover() && !!recMime() && !!(HTMLCanvasElement.prototype.captureStream);
const prevAuto = () => prevOn() && C.settings.prevAuto === true && !(navigator.connection && navigator.connection.saveData);
async function prevGet(v) {
  if (prevUrl[v.id]) return prevUrl[v.id];
  try { const h = await (await caches.open(PCACHE)).match(prevKey(v)); if (h) return (prevUrl[v.id] = URL.createObjectURL(await h.blob())); } catch {}
  return null;
}
function prevWant(id, first) {
  if (!id || prevUrl[id] || prevBad.has(id) || !prevOn()) return;
  if (!first && !prevAuto()) return;
  const i = prevQ.indexOf(id); if (i >= 0) prevQ.splice(i, 1);
  first ? prevQ.unshift(id) : prevQ.push(id); prevIn.add(id); prevPump();
}
function prevPump() {
  clearTimeout(prevT);
  if (prevBusy) return;
  // спершу ті, що на екрані, потім решта відеотеки — від нових до старих
  if (!prevQ.length && prevAuto() && M.isBlogCF()) {
    const next = [...C.videos.values()].filter(v => v.id && v.availabilityStatus === 'AVAILABLE' && !prevUrl[v.id] && !prevBad.has(v.id) && !prevDone.has(v.id))
      .sort((a, b) => String(b.driveCreatedAt || '').localeCompare(String(a.driveCreatedAt || '')))[0];
    if (next) prevQ.push(next.id);
  }
  if (!prevQ.length) return;
  // не заважаємо мініатюрам, наведенню й прихованій вкладці
  if (document.hidden || hovEl || thumbBusy || frameBusy || !tokenValid() || !swUsable() || !M.isBlogCF()) { prevT = setTimeout(prevPump, 1500); return; }
  const id = prevQ.shift(), v = C.videos.get(id);
  if (!v || v.availabilityStatus && v.availabilityStatus !== 'AVAILABLE') { prevIn.delete(id); return prevPump(); }
  prevBusy = true;
  (async () => {
    let ok = !!(await prevGet(v));
    if (!ok) ok = await prevMake(v);
    if (!ok && !document.hidden) prevBad.add(id);
    if (!ok && document.hidden) prevQ.unshift(id);
    prevDone.add(id); prevIn.delete(id); prevBusy = false; prevT = setTimeout(prevPump, 300);
  })();
}
function prevMake(v) {
  return new Promise(async done => {
    const mime = recMime(); if (!mime) return done(false);
    await swToken();
    const vid = document.createElement('video'), w = 180, ar = v.width && v.height ? v.height / v.width : 16 / 9, h = Math.round(w * ar / 2) * 2;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    let rec, chunks = [], fin = false, started = false;
    const clean = () => { clearTimeout(to); document.removeEventListener('visibilitychange', onHide); try { vid.pause(); } catch {} vid.removeAttribute('src'); vid.load(); };
    const fail = () => { if (fin) return; fin = true; clean(); try { rec && rec.state !== 'inactive' && rec.stop(); } catch {} done(false); };
    const finish = () => {
      if (fin) return; fin = true;
      rec.onstop = async () => {
        clean();
        const blob = new Blob(chunks, {type: mime.split(';')[0]});
        if (blob.size < 2000) return done(false);
        try { await (await caches.open(PCACHE)).put(prevKey(v), new Response(blob, {headers: {'content-type': blob.type}})); } catch {}
        prevUrl[v.id] = URL.createObjectURL(blob); done(true);
      };
      try { rec.stop(); } catch { done(false); }
    };
    const onHide = () => { if (document.hidden) fail(); };
    document.addEventListener('visibilitychange', onHide);
    const to = setTimeout(fail, 120000);
    const limit = () => Math.min(PREV_SEC, (vid.duration || PREV_SEC) - 0.05);
    const draw = () => {
      if (fin) return;
      try { g.drawImage(vid, 0, 0, w, h); } catch { return fail(); }
      if (vid.currentTime >= limit() || vid.ended) return finish();
      setTimeout(draw, 40);
    };
    vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.crossOrigin = 'anonymous';
    vid.onerror = fail; vid.onended = () => { if (started) finish(); };
    // поки відео підвантажується — запис на паузі, щоб у прев'ю не було «завислих» кадрів
    vid.onwaiting = () => { if (rec && rec.state === 'recording') rec.pause(); };
    vid.onplaying = () => {
      if (fin) return;
      if (!started) {
        started = true;
        try { rec = new MediaRecorder(cv.captureStream(24), {mimeType: mime, videoBitsPerSecond: 450000}); } catch { return fail(); }
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.start(); draw();
      } else if (rec && rec.state === 'paused') rec.resume();
    };
    vid.src = streamUrl(v);
    vid.play().catch(fail);
  });
}

// Перегляд при наведенні (комп'ютер)
let hovT = null, hovEl = null, hovId = null;
function hovStop() { clearTimeout(hovT); hovT = null; hovId = null; document.querySelectorAll('.cf-hovld').forEach(x => x.remove()); if (hovEl) { hovEl.pause(); hovEl.removeAttribute('src'); hovEl.load(); hovEl.remove(); hovEl = null; } }
function hovShow(th, src, id) {
  if (hovId !== id || !th.isConnected) return;
  const el = document.createElement('video');
  el.className = 'cf-hov'; el.muted = true; el.playsInline = true; el.loop = true; el.autoplay = true; el.preload = 'auto';
  el.addEventListener('playing', () => { el.classList.add('on'); th.querySelectorAll('.cf-hovld').forEach(x => x.remove()); }, {once: true});
  el.src = src; th.appendChild(el); hovEl = el;
}
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const th = e.target.closest && e.target.closest('.cf-card button.cf-th, .cf-row button.cf-th, .cf-mc .cf-th');
  if (!th || th.contains(e.relatedTarget)) return;
  hovStop();
  const id = (th.dataset.id || (th.closest('[data-id]') || {}).dataset?.id), v = id && C.videos.get(id);
  if (!v || C.sel || C.settings.hoverPreview === false) return;
  hovId = id;
  if (prevUrl[id]) { hovT = setTimeout(() => hovShow(th, prevUrl[id], id), 60); return; }   // готове прев'ю — одразу
  hovT = setTimeout(async () => {
    const u = await prevGet(v);
    if (u) return hovShow(th, u, id);
    if (!tokenValid() || !swUsable()) return;
    // прев'ю ще немає: показуємо відео напряму з Drive і ставимо це відео першим у черзу на прев'ю
    if (hovId === id && th.isConnected) th.insertAdjacentHTML('beforeend', '<span class="cf-hovld" aria-hidden="true"></span>');
    await swToken(); hovShow(th, streamUrl(v), id);
    if (prevAuto()) prevWant(id, true);
  }, 60);
});
document.addEventListener('pointerout', e => { if (!hovEl && !hovT) return; const th = e.target.closest && e.target.closest('.cf-th'); if (th && !th.contains(e.relatedTarget)) { hovStop(); prevPump(); } });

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
  setTimeout(() => thumbsBuild().catch(() => {}), 50);
  M.toast(`Синхронізовано: ${seen.size} ${pl(seen.size, ['відео','відео','відео'])}${added ? `, нових ${added}` : ''}`);
  rerender();
}
// Автосинхронізації немає: відео оновлюються лише кнопкою «Синхронізувати» (з комп'ютера).
function maybeAutoSync() {
  return;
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
/* --- діагностика: короткий журнал у localStorage, переживає «виліт» сторінки --- */
const DLOG = 'kab:cf:log';
function dlog(msg) { try { const a = JSON.parse(localStorage.getItem(DLOG) || '[]'); a.push(new Date().toTimeString().slice(0, 8) + ' ' + msg); localStorage.setItem(DLOG, JSON.stringify(a.slice(-80))); } catch {} }
let dRc = 0, dLast = '', dOn = false, dSnap = 0, dTh = 0, dThE = 0, dBeat = 0;
addEventListener('error', e => { if (M.isBlogCF()) dlog('ПОМИЛКА ' + (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '')); });
addEventListener('unhandledrejection', e => { if (M.isBlogCF()) dlog('ПОМИЛКА(promise) ' + String(e.reason && (e.reason.message || e.reason)).slice(0, 120)); });
setInterval(() => {
  if (!M.isBlogCF() || document.hidden) { dOn = false; return; }
  if (!dOn) { dOn = true; dlog(`СТАРТ ${isPhone() ? 'телефон' : 'компʼютер'} ${innerWidth}px ${navigator.userAgent.match(/(CriOS|FxiOS|Version|Chrome)\/[\d.]+/)?.[0] || ''}`); }
  const line = `вкладка=${C.tab} рендерів=${dRc} вузлів=${document.getElementsByTagName('*').length} img=${document.images.length} знімків=${dSnap} мініатюр=${dTh}/${dThE} відео=${C.videos.size} публ=${C.pubs.size}`;
  dRc = 0; dSnap = 0; dTh = 0; dThE = 0; dBeat++;
  if (line !== dLast || dBeat % 3 === 0) { dLast = line; dlog(line); }
}, 3000);
function view() {
  dRc++;
  const g = gate(); if (g) return heroCF() + g;
  ensureListen();
  if (C.calFull && C.tab !== 'cal') C.calFull = false;
  document.body.classList.toggle('cf-noscroll', !!C.calFull);
  const body = C.tab === 'set' ? setView() : C.tab === 'lib' ? libView() : C.tab === 'dash' ? dashView() : C.tab === 'col' ? colView() : C.tab === 'fold' ? foldView() : C.tab === 'cal' ? calView() : soon();
  return heroCF() + `<div class="ltabs cf-tabs">${TABS.map(([k, n]) => `<button class="${C.tab === k ? 'on' : ''}" data-cfa="tab" data-k="${k}">${n}</button>`).join('')}</div>` + syncBar() + tbBar() + body;
}
function heroCF() {
  const vids = [...C.videos.values()].filter(v => !v.archived);
  return M.hero('<i>(05)</i> Блог', 'Відеостудія', 'Відео з Google Drive, категорії й календар публікацій', [[vids.length, 'відео'], [vids.filter(v => v.preparationStatus === 'READY').length, 'готових'], [C.folders.size, pl(C.folders.size, ['папка','папки','папок'])]], 'Content Factory');
}
function syncBar() {
  const s = C.sync;
  if (s.running) return `<div class="cf-sync on"><span class="cf-spin"></span><b>Синхронізація</b><span>${esc(s.msg)}</span><span class="sp"></span><small>папок: ${s.folders}</small></div>`;
  if (s.err) return `<div class="cf-sync err"><b>⚠️</b><span>${esc(s.err)}</span><span class="sp"></span><button class="btn sm" data-cfa="reconnect">Підключити знову</button><button class="ic" data-cfa="errX" aria-label="Закрити">×</button></div>`;
  if (false) return `<div class="cf-sync"><span>${isPhone() ? 'Доступ до Google Drive закінчився (він діє годину). Натисни кнопку, щоб оновити. Якщо сайт відкритий усередині Instagram чи Telegram, краще відкрий його в Safari.' : 'Доступ до Google Drive оновиться сам при першому натисканні тут. Якщо ні — натисни кнопку.'}</span><span class="sp"></span><button class="btn sm" data-cfa="reconnect">Оновити доступ</button></div>`;
  return '';
}
function tbBar() {
  const T = C.tb; if (!T) return '';
  if (T.running) return `<div class="cf-sync on cf-tb"><span class="cf-spin"></span><b>Мініатюри</b><span>${T.done} з ${T.total}</span><progress max="${T.total}" value="${T.done}"></progress><span class="sp"></span><small>можна працювати далі</small><button class="ic" data-cfa="tbStop" aria-label="Зупинити" title="Зупинити">×</button></div>`;
  if (T.stopped && !isPhone()) return `<div class="cf-sync"><span>Мініатюри: готово ${T.done} з ${T.total}.</span><span class="sp"></span><button class="btn sm" data-cfa="tbGo">Продовжити</button><button class="ic" data-cfa="tbX" aria-label="Закрити">×</button></div>`;
  return '';
}
function soon() {
  const map = {col: 'Категорії й теги', cal: 'Великий календар публікацій з перетягуванням — етапи 5–6', ideas: 'Ідеї зі сценаріями й промптами (спільні з банком ідей Блогу) — етап 8', pub: 'Історія опублікованого — етап 7'};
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
// мініатюра: свіжий thumbnailLink із синхронізації; інакше — мініатюра Drive через сесію Google у браузері; інакше — заглушка
// Мініатюри: кеш браузера (Cache Storage) → авторизований запит до Drive → заглушка. Завантажуються лише видимі.
const TCACHE = 'cf-thumbs-v1', thumbUrl = {}, thumbQ = [], thumbIn = new Set(); let thumbBusy = 0, thumbObs = null;
const thumbKey = v => 'https://cf.thumb/' + encodeURIComponent(v.id) + '/' + encodeURIComponent(v.driveModifiedAt || '');
window.__cfThE = (img, id) => { thumbUrl[id] = 'none'; img.replaceWith(Object.assign(document.createElement('span'), {className: 'cf-ph', textContent: '🎬'})); };
const thumbHtml = v => { const u = thumbUrl[v.id]; if (!u && !v.thumbKey && isPhone() && v.id) return `<img src="https://drive.google.com/thumbnail?id=${encodeURIComponent(v.id)}&sz=w320" alt="" draggable="false" decoding="async" loading="lazy" referrerpolicy="no-referrer" onerror="__cfThE(this,'${esc(v.id)}')">`; return u && u !== 'none' ? `<img src="${esc(u)}" alt="" draggable="false" decoding="async">` : `<span class="cf-ph" data-th="${esc(v.id)}">🎬</span>`; };
function thumbPaint(id) { const u = thumbUrl[id]; if (!u || u === 'none') return; document.querySelectorAll(`[data-th="${CSS.escape(id)}"]`).forEach(ph => { const img = new Image(); img.alt = ''; img.draggable = false; img.decoding = 'async'; img.src = u; img.onerror = () => { thumbUrl[id] = 'none'; img.replaceWith(Object.assign(document.createElement('span'), {className: 'cf-ph', textContent: '🎬'})); }; ph.replaceWith(img); }); }
function thumbWant(id) { if (thumbUrl[id] || thumbIn.has(id)) return; thumbIn.add(id); thumbQ.push(id); thumbPump(); }
function thumbPump() { while (thumbBusy < 4 && thumbQ.length) { const id = thumbQ.shift(); thumbBusy++; thumbLoad(id).finally(() => { thumbBusy--; thumbIn.delete(id); thumbPump(); }); } }
// Мініатюри зберігаються у твоїй базі (cfThumbs/{id}, ~15 КБ JPEG) — їх видно з будь-якого пристрою без доступу до Drive.
// Створюються під час синхронізації на комп'ютері. Порядок: кеш браузера → база → (лише з доступом на комп'ютері) Drive.
const tKey = v => String(v.driveModifiedAt || v.sizeBytes || '1');
async function thumbLoad(id) {
  const v = C.videos.get(id); if (!v) return;
  let cache = null; try { cache = await caches.open(TCACHE); const hit = await cache.match(thumbKey(v)); if (hit) { thumbUrl[id] = URL.createObjectURL(await hit.blob()); thumbPaint(id); return; } } catch {}
  if (v.thumbKey) {
    try {
      const d = await userDoc().collection('cfThumbs').doc(id).get();
      const url = d.exists && d.data().d;
      if (url) {
        const blob = await (await fetch(url)).blob();
        if (cache) { try { await cache.put(thumbKey(v), new Response(blob, {headers: {'content-type': 'image/jpeg'}})); } catch {} }
        thumbUrl[id] = URL.createObjectURL(blob); thumbPaint(id); dTh++; return;
      }
    } catch (e) { dThE++; }
  }
  if (!tokenValid() || isPhone()) return;   // без доступу — заглушка; мініатюра зʼявиться після синхронізації
  const blob = await thumbMake(v);
  if (!blob) { thumbUrl[id] = 'none'; return; }
  if (cache) { try { await cache.put(thumbKey(v), new Response(blob, {headers: {'content-type': 'image/jpeg'}})); } catch {} }
  thumbUrl[id] = URL.createObjectURL(blob); thumbPaint(id);
  thumbStore(v, blob).catch(() => {});
}
// маленька JPEG (до 240 px завширшки) з мініатюри Drive або, якщо її немає, з кадру відео
async function thumbMake(v) {
  let src = null;
  try {
    let link = C.thumbs[v.id];
    if (!link) { const m = await api('files/' + encodeURIComponent(v.id), {fields: 'thumbnailLink', supportsAllDrives: 'true'}); link = m.thumbnailLink; if (link) C.thumbs[v.id] = link; }
    if (link) { const r = await fetch(link.replace(/=s\d+$/, '=s480'), {headers: {Authorization: 'Bearer ' + C.token}}); if (r.ok) src = await r.blob(); }
  } catch {}
  if (!src && swUsable() && !isPhone()) src = await frameThumb(v);
  if (!src) return null;
  return shrink(src, 240);
}
async function shrink(blob, w) {
  try {
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, w / bmp.width), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close && bmp.close();
    return await new Promise(ok => cv.toBlob(b => ok(b || blob), 'image/jpeg', 0.72));
  } catch { return blob; }
}
const blobToData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function thumbStore(v, blob) {
  if (blob.size > 300000) blob = await shrink(blob, 160);
  const d = await blobToData(blob), ud = userDoc(), k = tKey(v);
  await ud.collection('cfThumbs').doc(v.id).set({d, k, at: now()});
  await ud.collection('cfVideos').doc(v.id).set({thumbKey: k}, {merge: true});
}
// після синхронізації: мініатюри для всіх відео, у яких її ще немає або файл змінився.
// Працює у фоні (по 3 одночасно), не залежить від вкладки; вже готові не перероблюються.
async function thumbsBuild() {
  if (C.tb && C.tb.running) return;
  const need = [...C.videos.values()].filter(v => v.id && v.availabilityStatus === 'AVAILABLE' && v.thumbKey !== tKey(v));
  if (!need.length) return;
  const T = C.tb = {running: true, total: need.length, done: 0, made: 0};
  rerender();
  let i = 0;
  const worker = async () => {
    while (i < need.length && T.running && tokenValid()) {
      const v = C.videos.get(need[i++].id);
      if (v && v.thumbKey !== tKey(v)) {
        try {
          let blob = null;
          try { const hit = await (await caches.open(TCACHE)).match(thumbKey(v)); if (hit) blob = await shrink(await hit.blob(), 240); } catch {}
          if (!blob) blob = await thumbMake(v);
          if (blob) { await thumbStore(v, blob); T.made++; if (!thumbUrl[v.id] || thumbUrl[v.id] === 'none') { thumbUrl[v.id] = URL.createObjectURL(blob); thumbPaint(v.id); } }
        } catch {}
      }
      T.done++; if (T.done % 5 === 0 || T.done === T.total) rerender();
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const stopped = T.done < T.total;
  C.tb = {running: false, total: T.total, done: T.done, made: T.made, stopped};
  if (!stopped) M.toast(`Мініатюри готові: ${T.made}`);
  rerender();
}
// На телефонах кадр із великого відео не дістаємо: це забирає багато памʼяті, і Safari може «вилетіти»
const isPhone = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
async function frameFallback(v, cache) {
  if (!swUsable() || isPhone()) { thumbUrl[v.id] = 'none'; return false; }
  const blob = await frameThumb(v);
  if (!blob) { thumbUrl[v.id] = 'none'; return false; }
  if (cache) { try { await cache.put(thumbKey(v), new Response(blob, {headers: {'content-type': 'image/jpeg'}})); } catch {} }
  thumbUrl[v.id] = URL.createObjectURL(blob); thumbPaint(v.id); return true;
}
function thumbScan() {
  if (!('IntersectionObserver' in window)) { document.querySelectorAll('[data-th]').forEach(p => thumbWant(p.dataset.th)); return; }
  if (!thumbObs) thumbObs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { thumbObs.unobserve(x.target); thumbWant(x.target.dataset.th); } }), {rootMargin: '300px'});
  document.querySelectorAll('[data-th]:not([data-tho])').forEach(p => { p.dataset.tho = '1'; thumbObs.observe(p); });
}
// прев'ю — для карток, які видно на екрані (незалежно від того, чи мініатюра вже в кеші)
let prevObs = null;
function prevScan() {
  if (!prevAuto() || !('IntersectionObserver' in window)) return;
  if (!prevObs) prevObs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { prevObs.unobserve(x.target); prevWant(x.target.dataset.vid); } }), {rootMargin: '200px'});
  document.querySelectorAll('[data-vid]:not([data-pvo])').forEach(p => { p.dataset.pvo = '1'; prevObs.observe(p); });
}
new MutationObserver(() => { if (document.querySelector('[data-vid]:not([data-pvo])')) prevScan(); }).observe(document.body, {childList: true, subtree: true});
new MutationObserver(() => { if (document.querySelector('[data-th]:not([data-tho])')) thumbScan(); }).observe(document.body, {childList: true, subtree: true});
const retryThumbs = () => { for (const id of Object.keys(thumbUrl)) if (thumbUrl[id] === 'none') delete thumbUrl[id]; document.querySelectorAll('[data-th]').forEach(p => thumbWant(p.dataset.th)); };
const cardMini = v => `<button class="cf-mc" data-cfa="open" data-id="${esc(v.id)}"><div class="cf-th">${thumbHtml(v)}</div><small>${esc(title(v))}</small></button>`;
const labelsOf = (v, k) => (v[LBL[k][1]] || []).map(id => (k === 'col' ? C.cols : k === 'cat' ? C.cats : C.tags).get(id)).filter(Boolean);
const D14 = 14 * 864e5, D30 = 30 * 864e5;
const SMART = [
  ['all', 'Усі відео', '🎞️', v => !v.archived],
  ['recent', 'Нещодавно додані', '🆕', v => !v.archived && Date.now() - Date.parse(v.importedAt || 0) < (+(C.settings.recentDays || 14)) * 864e5],
  ['fav', 'Обране', '★', v => !v.archived && v.favorite],
  ['ready', 'Готові до публікації', '✅', v => !v.archived && v.preparationStatus === 'READY'],
  ['attention', 'Потребують уваги', '⚠️', v => !v.archived && (v.availabilityStatus !== 'AVAILABLE' || (v.preparationStatus || 'RAW') === 'RAW' && Date.now() - Date.parse(v.importedAt || 0) > D30)],
  ['missing', 'Відсутні файли', '🚫', v => v.availabilityStatus && v.availabilityStatus !== 'AVAILABLE'],
  ['archived', 'Архів', '🗄', v => v.archived]
];
// автоматичні категорії з урахуванням налаштувань: свої назви, приховані
const smName = k => ((C.settings.smartNames || {})[k] || '').trim() || (SMART.find(x => x[0] === k) || [])[1] || k;
const smartList = () => SMART.filter(x => x[0] === 'all' || !(C.settings.smartHide || []).includes(x[0])).map(([k, n, ic, fn]) => [k, smName(k), ic, fn]);
const colTree = () => { const all = [...C.cols.values()].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || String(a.name).localeCompare(b.name, 'uk')), out = [];
  const walk = (pid, d) => all.filter(x => (x.parentCollectionId || null) === pid).forEach(x => { out.push([x, d]); if (d < 3) walk(x.id, d + 1); });
  walk(null, 0); all.forEach(x => { if (!out.some(([y]) => y === x)) out.push([x, 0]); }); return out; };
const colDesc = id => { const ids = new Set([id]); let grow = true; while (grow) { grow = false; for (const x of C.cols.values()) if (x.parentCollectionId && ids.has(x.parentCollectionId) && !ids.has(x.id)) { ids.add(x.id); grow = true; } } return ids; };
const SORTS = [['new','Спершу нові'],['old','Спершу старі'],['az','Назва А–Я'],['za','Назва Я–А'],['mod','Нещодавно змінені'],['durU','Тривалість ↑'],['durD','Тривалість ↓'],['sizeD','Розмір ↓']];
const DURS = [['all','будь-яка'],['s30','до 30 с'],['s60','30–60 с'],['m3','1–3 хв'],['long','довші за 3 хв']];
const ADDED = [['all','будь-коли'],['d7','за 7 днів'],['d30','за 30 днів']];
const fActive = () => { const f = C.f; return f.smart.length + f.col.length + (f.cat ? 1 : 0) + f.tag.length + f.prep.length + (f.fav ? 1 : 0) + (f.av !== 'all' ? 1 : 0) + (f.ori !== 'all' ? 1 : 0) + f.folder.length + (f.dur !== 'all' ? 1 : 0) + (f.added !== 'all' ? 1 : 0) + (f.arch ? 1 : 0); };
function filtered() {
  const f = C.f, q = C.q.trim().toLowerCase(), t0 = Date.now();
  let a = [...C.videos.values()].filter(v => f.arch ? v.archived : f.smart.includes('archived') ? true : !v.archived);
  // категорії (автоматичні й свої) — відео, що входить хоча б в одну з обраних
  if (f.smart.length || f.col.length) {
    const sms = SMART.filter(x => f.smart.includes(x[0])).map(x => x[3]), ids = new Set(f.col.flatMap(id => [...colDesc(id)]));
    a = a.filter(v => sms.some(fn => fn(v)) || (v.collectionIds || []).some(x => ids.has(x)));
  }
  if (q) a = a.filter(v => [v.customTitle, v.originalFileName, v.driveFolderName, v.notes, ...['col','cat','tag'].flatMap(k => labelsOf(v, k).map(x => x.name))].some(x => String(x || '').toLowerCase().includes(q)));
  if (f.cat) a = a.filter(v => (v.categoryIds || []).includes(f.cat));
  if (f.tag.length) a = a.filter(v => (v.tagIds || []).some(x => f.tag.includes(x)));
  if (f.prep.length) a = a.filter(v => f.prep.includes(v.preparationStatus || 'RAW'));
  if (f.fav) a = a.filter(v => v.favorite);
  if (f.av === 'ok') a = a.filter(v => v.availabilityStatus === 'AVAILABLE'); else if (f.av === 'bad') a = a.filter(v => v.availabilityStatus !== 'AVAILABLE');
  if (f.ori !== 'all') a = a.filter(v => { if (!v.width || !v.height) return false; return f.ori === 'v' ? v.height > v.width : f.ori === 'h' ? v.width > v.height : v.width === v.height; });
  if (f.folder.length) a = a.filter(v => f.folder.includes(v.driveFolderName));
  if (f.dur !== 'all') a = a.filter(v => { const s = (v.durationMs || 0) / 1000; return f.dur === 's30' ? s > 0 && s <= 30 : f.dur === 's60' ? s > 30 && s <= 60 : f.dur === 'm3' ? s > 60 && s <= 180 : s > 180; });
  if (f.added !== 'all') { const lim = t0 - (f.added === 'd7' ? 7 : 30) * 864e5; a = a.filter(v => Date.parse(v.importedAt || v.driveCreatedAt || 0) >= lim); }
  const T = v => title(v).toLowerCase(), D = v => String(v.driveCreatedAt || v.importedAt || '');
  const S = {new: (x, y) => D(y).localeCompare(D(x)), old: (x, y) => D(x).localeCompare(D(y)), az: (x, y) => T(x).localeCompare(T(y), 'uk'), za: (x, y) => T(y).localeCompare(T(x), 'uk'),
    mod: (x, y) => String(y.driveModifiedAt || '').localeCompare(String(x.driveModifiedAt || '')), durU: (x, y) => (x.durationMs || 0) - (y.durationMs || 0), durD: (x, y) => (y.durationMs || 0) - (x.durationMs || 0), sizeD: (x, y) => (y.sizeBytes || 0) - (x.sizeBytes || 0)};
  return a.sort(S[C.sort] || S.new);
}
/* --- налаштовувані кнопки фільтрів і сортування у Відеотеці --- */
const QF = {cat: ['🏷', 'Категорія'], folder: ['📁', 'Колекція'], prep: ['🎬', 'Статус'], tag: ['#', 'Теги'], fav: ['★', 'Обране'], dur: ['⏱', 'Тривалість'], added: ['🗓', 'Додано']};
const libQuick = () => Array.isArray(C.settings.libQuick) ? C.settings.libQuick : ['cat', 'folder'];
const libSorts = () => { const a = Array.isArray(C.settings.libSorts) && C.settings.libSorts.length ? C.settings.libSorts : SORTS.map(x => x[0]); return SORTS.filter(x => a.includes(x[0])); };
function sortSel() {
  const so = libSorts(); if (!so.some(x => x[0] === C.sort)) C.sort = so[0] ? so[0][0] : 'new';
  if (so.length < 2) return '';
  if (so.length === 2) return `<div class="cf-seg cf-sortseg" role="group" aria-label="Сортування">${so.map(([k, n]) => `<button class="${C.sort === k ? 'on' : ''}" data-cfa="sortSet" data-k="${k}">${n.replace('Спершу ', '')}</button>`).join('')}</div>`;
  return `<select data-cfc="sort" aria-label="Сортування">${so.map(([k, n]) => `<option value="${k}" ${C.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
}
function qfOpts(k, folders) {
  const f = C.f;
  if (k === 'cat') return [...smartList().filter(x => x[0] !== 'all').map(([id, n, ic]) => ['smart', id, ic + ' ' + n, f.smart.includes(id)]), ...colTree().map(([x, d]) => ['col', x.id, '\u00a0'.repeat(d * 3) + (x.icon || '•') + ' ' + x.name, f.col.includes(x.id)])];
  if (k === 'folder') return folders.map(x => ['folder', x, '📁 ' + x, f.folder.includes(x)]);
  if (k === 'prep') return Object.entries(PREP).map(([id, n]) => ['prep', id, n, f.prep.includes(id)]);
  if (k === 'tag') return [...C.tags.values()].map(x => ['tag', x.id, '#' + x.name, f.tag.includes(x.id)]);
  if (k === 'dur') return DURS.map(([id, n]) => ['dur', id, n, f.dur === id]);
  if (k === 'added') return ADDED.map(([id, n]) => ['added', id, n, f.added === id]);
  return [];
}
function quickBtns(folders) {
  return libQuick().filter(k => QF[k]).map(k => {
    const f = C.f, n = k === 'cat' ? f.smart.length + f.col.length : k === 'folder' ? f.folder.length : k === 'prep' ? f.prep.length : k === 'tag' ? f.tag.length : k === 'fav' ? (f.fav ? 1 : 0) : k === 'dur' ? (f.dur !== 'all' ? 1 : 0) : k === 'added' ? (f.added !== 'all' ? 1 : 0) : 0;
    if (k === 'fav') return `<button class="btn gh sm cf-qf ${f.fav ? 'on' : ''}" data-cfa="f" data-k="fav" data-v="1">★ Обране</button>`;
    const multi = !['dur', 'added'].includes(k), opts = C.qf === k ? qfOpts(k, folders) : [];
    return `<div class="cf-qfw"><button class="btn gh sm cf-qf ${n ? 'on' : ''}" data-cfa="qf" data-k="${k}" aria-expanded="${C.qf === k}">${QF[k][0]} ${QF[k][1]}${n && multi ? ` · ${n}` : ''} ▾</button>
    ${C.qf === k ? `<div class="cf-menu cf-qfm" role="menu"><div class="cf-qfh"><b>${QF[k][1]}</b><span class="sp"></span><button class="ic cf-mx" data-cfa="qfX" aria-label="Закрити">×</button></div>${opts.length ? opts.map(([fk, v, lbl, on]) => `<button data-cfa="f" data-k="${fk}" data-v="${esc(v)}" role="menuitem${multi ? 'checkbox' : 'radio'}" aria-checked="${on}" class="${on ? 'on' : ''}">${multi ? `<i class="cf-ck ${on ? 'on' : ''}" style="--lc:var(--pri)">${on ? '✓' : ''}</i>` : on ? '● ' : '○ '}${esc(lbl)}</button>`).join('') : '<p class="hint" style="padding:6px 10px;margin:0">Немає варіантів</p>'}
    ${n ? `<button data-cfa="qfClr" data-k="${k}" class="cf-qfc">Очистити</button>` : ''}</div>` : ''}</div>`;
  }).join('');
}
function libView() {
  if (!C.loaded.v) return `<div class="card"><div class="cf-grid">${'<div class="cf-card sk"><div class="cf-th"></div><div class="cf-sk"></div></div>'.repeat(8)}</div></div>`;
  if (!C.videos.size) return `<div class="card cf-empty"><div class="cf-ill">📂</div><h3>Відеотека порожня</h3><p>${C.folders.size ? 'У підключених папках ще немає відео. Додай їх на Google Drive і натисни «Синхронізувати».' : 'Підключи Google Drive і папку з відео — вони зʼявляться тут.'}</p><div class="row" style="justify-content:center"><button class="btn" data-cfa="tab" data-k="set">До налаштувань</button></div></div>`;
  const vids = filtered(), shown = vids.slice(0, C.lim), mode = C.settings.libraryView || 'grid', fa = fActive();
  const folders = [...new Set([...C.videos.values()].map(v => v.driveFolderName).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uk'));
  const chip = (k, val, n, on) => `<button class="cf-chip ${on ? 'on' : ''}" data-cfa="f" data-k="${k}" data-v="${esc(val)}">${n}</button>`;
  return `<div class="card cf-lib"><div class="cf-tool"><input class="in" data-cfi="q" value="${esc(C.q)}" placeholder="Пошук: назва, папка, нотатки" aria-label="Пошук відео">
  <button class="btn gh sm ${C.fOpen || fa ? 'on' : ''}" data-cfa="fToggle">Фільтри${fa ? ` · ${fa}` : ''}</button>
  ${sortSel()}${quickBtns(folders)}
  <div class="cf-seg" role="group" aria-label="Вигляд">${[['grid','▦','Сітка'],['list','☰','Список'],['compact','⊞','Компактно']].map(([k, i, n]) => `<button class="${mode === k ? 'on' : ''}" data-cfa="viewMode" data-k="${k}" title="${n}" aria-label="${n}">${i}</button>`).join('')}</div>
  <button class="btn gh sm ${C.sel ? 'on' : ''}" data-cfa="selMode">${C.sel ? 'Готово' : '☑ Вибрати'}</button>
</div>
  ${bulkBar(vids)}
  ${C.fOpen ? `<div class="cf-filters"><button class="ic cf-fx" data-cfa="fToggle" aria-label="Закрити фільтри" title="Закрити">×</button>
   <div><span>Колекція</span>${folders.map(x => chip('folder', x, '📁 ' + esc(x), C.f.folder.includes(x))).join('')}</div>
   <div><span>Категорія</span>${smartList().filter(x => x[0] !== 'all').map(([k, n, ic]) => chip('smart', k, ic + ' ' + n, C.f.smart.includes(k))).join('')}${colTree().map(([x]) => chip('col', x.id, esc((x.icon || '') + ' ' + x.name), C.f.col.includes(x.id))).join('')}</div>
   ${C.tags.size ? `<div><span>Теги</span>${[...C.tags.values()].map(x => chip('tag', x.id, '#' + esc(x.name), C.f.tag.includes(x.id))).join('')}</div>` : ''}
   <div><span>Статус</span>${Object.entries(PREP).map(([k, n]) => chip('prep', k, n, C.f.prep.includes(k))).join('')}</div>
   <div><span>Тип</span>${chip('fav', '1', '★ обране', C.f.fav)}${[['all','усі'],['v','вертикальні'],['h','горизонтальні']].map(([k, n]) => chip('ori', k, n, C.f.ori === k)).join('')}</div>
   <div><span>Тривалість</span>${DURS.map(([k, n]) => chip('dur', k, n, C.f.dur === k)).join('')}</div>
   <div><span>Додано</span>${ADDED.map(([k, n]) => chip('added', k, n, C.f.added === k)).join('')}</div>
   <div><span>Доступність</span>${[['all','усі'],['ok','доступні'],['bad','з проблемами']].map(([k, n]) => chip('av', k, n, C.f.av === k)).join('')}${chip('arch', '1', '🗄 архів', C.f.arch)}</div>
   ${C.cats.size ? `<div><span>Мітки</span>${[['cat', 'мітка', C.cats]].filter(x => x[2].size).map(([k, n, m]) => `<select data-cfc="fl" data-k="${k}" aria-label="${n}"><option value="">${n}: усі</option>${[...m.values()].sort((a, b) => String(a.name).localeCompare(b.name, 'uk')).map(x => `<option value="${esc(x.id)}" ${C.f[k] === x.id ? 'selected' : ''}>${esc(x.icon || '')} ${esc(x.name)}</option>`).join('')}</select>`).join('')}</div>` : ''}
   ${false ? `<div><span>Папка</span><select data-cfc="folder" aria-label="Папка"><option value="">усі папки</option>${folders.map(x => `<option ${C.f.folder === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>` : ''}
   ${fa ? '<div><button class="btn gh sm" data-cfa="fClear">Скинути всі фільтри</button></div>' : ''}</div>` : ''}
  <p class="cf-cnt">${vids.length} ${pl(vids.length, ['відео','відео','відео'])}${vids.length !== C.videos.size ? ` з ${C.videos.size}` : ''}${fa || C.q ? ' <button class="cf-reset" data-cfa="fClear">× Скинути фільтри</button>' : ''}</p>
  ${shown.length ? (mode === 'list' ? `<div class="cf-list">${shown.map(rowItem).join('')}</div>` : `<div class="cf-grid ${mode === 'compact' ? 'compact' : ''}">${shown.map(card).join('')}</div>`)
    : `<div class="cf-empty" style="padding:24px"><p>Нічого не знайдено${C.q ? ` за «${esc(C.q)}»` : ''}.</p><button class="btn gh sm" data-cfa="fClear">Скинути пошук і фільтри</button></div>`}
  ${vids.length > C.lim ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gh" data-cfa="more">Показати ще ${Math.min(120, vids.length - C.lim)}</button></div>` : ''}</div>`;
}
const badges = v => { const av = v.availabilityStatus || 'UNKNOWN'; return `<div class="cf-badges"><em class="cf-st ${v.preparationStatus || 'RAW'}">${PREP[v.preparationStatus] || 'сире'}</em>${av !== 'AVAILABLE' ? `<em class="cf-av">${AV[av] || av}</em>` : ''}</div>`; };
const menuBtn = v => `<button class="cf-dots" data-cfa="menu" data-id="${esc(v.id)}" aria-label="Дії з відео" aria-haspopup="menu">⋯</button>${C.menu === v.id ? menuHtml(v) : ''}`;
// часто вживані категорії й статуси — для швидкого вибору з меню ⋯
// останні використані категорії (новіші — першими); зберігається лише на цьому пристрої
const RCK = 'cf:rcat';
function recentCats() { try { return JSON.parse(localStorage.getItem(RCK)) || []; } catch (e) { return []; } }
function useCat(id) { if (!id) return; try { const a = [id, ...recentCats().filter(x => x !== id)].slice(0, 20); localStorage.setItem(RCK, JSON.stringify(a)); } catch (e) {} }
function topCats(v, n = 3) {
  const cnt = new Map(); for (const x of C.videos.values()) for (const id of x.collectionIds || []) cnt.set(id, (cnt.get(id) || 0) + 1);
  const rec = recentCats().map(id => C.cols.get(id)).filter(Boolean);
  const rest = [...C.cols.values()].filter(x => !rec.includes(x)).sort((a, b) => (cnt.get(b.id) || 0) - (cnt.get(a.id) || 0) || (a.sortOrder || 0) - (b.sortOrder || 0));
  const all = [...rec, ...rest];   // спершу останні вибрані, потім (якщо ще мало) — найчастіші
  const mine = new Set(v.collectionIds || []), top = all.slice(0, n);
  for (const x of all) if (mine.has(x.id) && !top.includes(x)) top.push(x);   // відмічені для цього відео — завжди видно
  return top;
}
function topStats(v, n = 3) {
  const cnt = {}; for (const x of C.videos.values()) { const k = x.preparationStatus || 'RAW'; cnt[k] = (cnt[k] || 0) + 1; }
  const all = Object.keys(PREP).sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0)), top = all.slice(0, n), cur = v.preparationStatus || 'RAW';
  if (!top.includes(cur)) top.push(cur);
  return top;
}
function menuHtml(v) {
  const on = new Set(v.collectionIds || []), cur = v.preparationStatus || 'RAW';
  const catBtn = x => `<button data-cfa="mLbl" data-id="${esc(x.id)}" data-v="${esc(v.id)}" role="menuitemcheckbox" aria-checked="${on.has(x.id)}" style="--lc:${esc(x.color || '#999')}"><i class="cf-ck ${on.has(x.id) ? 'on' : ''}">${on.has(x.id) ? '✓' : ''}</i><span class="cf-sic">${esc(x.icon || '')}</span>${esc(x.name)}</button>`;
  const stBtn = k => `<button data-cfa="mSt" data-k="${k}" data-v="${esc(v.id)}" role="menuitemradio" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}"><i class="cf-rd ${cur === k ? 'on' : ''}"></i>${esc(PREP[k])}</button>`;
  if (C.menuSub === 'cat') return `<div class="cf-menu cf-mcat" role="menu"><div class="cf-mct"><button class="ic" data-cfa="menuSub" data-k="" data-id="${esc(v.id)}" aria-label="Назад">‹</button><b>Усі категорії</b><span class="sp"></span><button class="ic cf-mx" data-cfa="menuX" aria-label="Закрити">×</button></div>
    <div class="cf-mcl">${colTree().map(([x]) => catBtn(x)).join('') || '<p class="hint" style="padding:6px 10px;margin:0">Ще немає категорій — створи першу нижче.</p>'}</div>
    <input class="in cf-qadd" placeholder="＋ нова категорія" data-cfe="qadd" data-k="col" data-v="${esc(v.id)}" aria-label="Нова категорія"></div>`;
  if (C.menuSub === 'st') return `<div class="cf-menu cf-mcat" role="menu"><div class="cf-mct"><button class="ic" data-cfa="menuSub" data-k="" data-id="${esc(v.id)}" aria-label="Назад">‹</button><b>Усі статуси</b><span class="sp"></span><button class="ic cf-mx" data-cfa="menuX" aria-label="Закрити">×</button></div>
    <div class="cf-mcl">${Object.keys(PREP).map(stBtn).join('')}</div></div>`;
  const tc = topCats(v), ts = topStats(v);
  return `<div class="cf-menu cf-mcat cf-mq" role="menu">
    <div class="cf-mct"><b>Категорії</b><span class="sp"></span><button class="ic cf-mx" data-cfa="menuX" aria-label="Закрити">×</button></div>
    <div class="cf-mcl">${tc.map(catBtn).join('')}<button data-cfa="menuSub" data-k="cat" data-id="${esc(v.id)}" class="cf-more">${tc.length ? 'Інші категорії…' : '＋ Створити категорію'} ›</button></div>
    <div class="cf-mct"><b>Статус</b></div>
    <div class="cf-mcl">${ts.map(stBtn).join('')}${ts.length < Object.keys(PREP).length ? `<button data-cfa="menuSub" data-k="st" data-id="${esc(v.id)}" class="cf-more">Інші статуси… ›</button>` : ''}</div>
    <div class="cf-mcl cf-msep"><button data-cfa="mPlan" data-id="${esc(v.id)}" role="menuitem">📅 Запланувати${(() => { const n = [...C.pubs.values()].filter(p => p.videoId === v.id && p.status !== 'CANCELLED').length; return n ? ` <small class="cf-mcn">· уже ${n}</small>` : ''; })()}</button><button data-cfa="fav" data-id="${esc(v.id)}" role="menuitem">${v.favorite ? '☆ Прибрати з обраного' : '★ В обране'}</button><button data-cfa="details" data-id="${esc(v.id)}" role="menuitem">✎ Деталі</button></div></div>`;
}
const labelDots = v => { const L = [...labelsOf(v, 'col'), ...labelsOf(v, 'cat')].slice(0, 4), T = labelsOf(v, 'tag').slice(0, 3); return L.length || T.length ? `<div class="cf-lbl">${L.map(x => `<i style="--lc:${esc(x.color || '#999')}" title="${esc(x.name)}">${esc(x.icon || '')}${esc(x.name)}</i>`).join('')}${T.map(x => `<i class="t">#${esc(x.name)}</i>`).join('')}</div>` : ''; };
// мітка дати публікації на мініатюрі: найближча запланована (або остання опублікована)
function planTag(v) {
  const ps = [...C.pubs.values()].filter(p => p.videoId === v.id && p.date && p.status !== 'CANCELLED');
  if (!ps.length) return '';
  const t0 = todayK(), up = ps.filter(p => p.status !== 'PUBLISHED' && p.date >= t0).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const p = up[0] || ps.sort((a, b) => b.date.localeCompare(a.date))[0], late = p.status !== 'PUBLISHED' && p.date < t0;
  const d = new Date(p.date + 'T12:00').toLocaleDateString('uk', {day: 'numeric', month: 'short'}).replace('.', '');
  const icon = p.status === 'PUBLISHED' ? '✓' : late ? '⚠' : p.date === t0 ? '⏰' : '📅';
  const today = p.status !== 'PUBLISHED' && p.date === t0;
  return `<span class="cf-plan ${p.status === 'PUBLISHED' ? 'done' : late ? 'late' : today ? 'today' : 'up'}" title="${p.status === 'PUBLISHED' ? 'Опубліковано' : late ? 'Дата вже минула' : today ? 'Сьогодні' : 'Заплановано'}">${icon} ${esc(d)}${p.time ? ' · ' + esc(M.fmtT(p.time)) : ''}${ps.length > 1 ? ` <em>+${ps.length - 1}</em>` : ''}</span>`;
}
function card(v) {
  const vert = v.height && v.width ? v.height >= v.width : true, sel = C.sel, on = sel && sel.has(v.id);
  return `<article class="cf-card ${v.availabilityStatus !== 'AVAILABLE' ? 'miss' : ''} ${on ? 'sel' : ''}" draggable="${sel ? 'false' : 'true'}" data-vid="${esc(v.id)}"><button class="cf-th ${vert ? '' : 'wide'}" data-cfa="${sel ? 'selT' : 'open'}" data-id="${esc(v.id)}" aria-label="${sel ? 'Вибрати' : 'Переглянути'} «${esc(title(v))}»" ${sel ? `aria-pressed="${on}"` : ''}>${thumbHtml(v)}${sel ? `<span class="cf-chk2">${on ? '✓' : ''}</span>` : '<span class="cf-play">▶</span>'}${v.durationMs ? `<span class="cf-dur">${fmtDur(v.durationMs)}</span>${planTag(v)}` : ''}${v.favorite ? '<span class="cf-fav">★</span>' : ''}</button>
  <div class="cf-ci"><div class="cf-crow"><b title="${esc(v.originalFileName)}">${esc(title(v))}</b>${menuBtn(v)}</div><small>📁 ${esc(v.driveFolderName || '')}${v.sizeBytes ? ' · ' + fmtSize(v.sizeBytes) : ''}</small>${badges(v)}${labelDots(v)}</div></article>`;
}
function rowItem(v) {
  const sel = C.sel, on = sel && sel.has(v.id);
  return `<div class="cf-row ${v.availabilityStatus !== 'AVAILABLE' ? 'miss' : ''} ${on ? 'sel' : ''}" draggable="${sel ? 'false' : 'true'}" data-vid="${esc(v.id)}"><button class="cf-th" data-cfa="${sel ? 'selT' : 'open'}" data-id="${esc(v.id)}" aria-label="Переглянути «${esc(title(v))}»">${thumbHtml(v)}${planTag(v)}</button>
  <div class="cf-ci"><b>${v.favorite ? '★ ' : ''}${esc(title(v))}</b><small>${esc(v.originalFileName || '')}</small><small>📁 ${esc(v.driveFolderName || '')}${v.durationMs ? ' · ' + fmtDur(v.durationMs) : ''}${v.width ? ` · ${v.width}×${v.height}` : ''}${v.sizeBytes ? ' · ' + fmtSize(v.sizeBytes) : ''}</small>${labelDots(v)}</div>
  ${badges(v)}<span class="cf-rd">${v.driveCreatedAt ? new Date(v.driveCreatedAt).toLocaleDateString('uk-UA', {day: 'numeric', month: 'short'}) : ''}</span><div class="cf-rm">${menuBtn(v)}</div></div>`;
}


/* ---------- масові дії ---------- */
function bulkBar(list) {
  if (!C.sel) return '';
  const n = C.sel.size;
  return `<div class="cf-bulk"><b>Вибрано: ${n}</b><button class="btn gh sm" data-cfa="selAll">Усі ${list.length}</button>${n ? `<button class="btn gh sm" data-cfa="selNone">Зняти</button>
  <span class="sp"></span><button class="btn sm" data-cfa="bm" data-k="addCol">＋ В категорію</button><button class="btn gh sm" data-cfa="bm" data-k="remCol">− З категорії</button><button class="btn gh sm" data-cfa="bm" data-k="addTag"># Тег</button><button class="btn gh sm" data-cfa="bm" data-k="addCat">＋ Мітка</button><button class="btn gh sm" data-cfa="bm" data-k="status">Статус</button><button class="btn gh sm" data-cfa="bm" data-k="fav">★ В обране</button><button class="btn gh sm" data-cfa="bm" data-k="arch">🗄 Архів</button>` : '<span class="hint" style="margin:0">Натискай на відео, щоб вибрати</span>'}</div>`;
}
function drawBm() {
  let el = document.getElementById('cfbm');
  if (!C.bm) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cfbm'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  const k = C.bm.k, n = C.sel ? C.sel.size : 0, b = C.bm;
  const T = {addCol: 'Додати в категорію', remCol: 'Прибрати з категорії', addTag: 'Додати тег', addCat: 'Додати мітку', status: 'Змінити статус підготовки', fav: 'Додати в обране', arch: 'Перенести в архів кабінету'}[k];
  const list = (map, kk) => { const items = kk === 'col' ? colTree() : [...map.values()].sort((a, c2) => String(a.name).localeCompare(c2.name, 'uk')).map(x => [x, 0]);
    return `<div class="cf-blist">${items.map(([x, d]) => `<button class="${b.v === x.id ? 'on' : ''}" data-cfa="bmPick" data-v="${esc(x.id)}" style="--lc:${esc(x.color || '#999')};padding-left:${12 + d * 16}px"><i></i>${esc(x.icon || '')} ${esc(x.name)}</button>`).join('') || '<p class="empty">Ще немає — створи нижче</p>'}</div>
    <div class="row"><input class="in" id="cf-bm-new" placeholder="Нова ${LBL[kk][2]}…" data-kk="${kk}"><button class="btn gh sm" data-cfa="bmNew" data-kk="${kk}">Створити</button></div>`; };
  const body = k === 'addCol' || k === 'remCol' ? list(C.cols, 'col') : k === 'addTag' ? list(C.tags, 'tag') : k === 'addCat' ? list(C.cats, 'cat')
    : k === 'status' ? `<div class="cf-blist">${Object.entries(PREP).map(([s, nm]) => `<button class="${b.v === s ? 'on' : ''}" data-cfa="bmPick" data-v="${s}">${nm}</button>`).join('')}</div>` : `<p>${k === 'arch' ? 'Відео сховаються з відеотеки в «Архів». Файли на Google Drive не зміняться.' : ''}</p>`;
  const ready = ['fav', 'arch'].includes(k) || b.v;
  el.innerHTML = `<div class="cf-mbox cf-small"><div class="cf-mh"><b>${T}</b><span class="sp"></span><button class="ic" data-cfa="bmClose" aria-label="Закрити">×</button></div><div class="cf-vbody">${body}
  <div class="row" style="margin-top:12px"><button class="btn" data-cfa="bmApply" ${ready ? '' : 'disabled'}>Застосувати до ${n} ${pl(n, ['відео','відео','відео'])}</button><button class="btn gh" data-cfa="bmClose">Скасувати</button></div></div></div>`;
}
async function bmApply() {
  const k = C.bm.k, v = C.bm.v, ids = [...(C.sel || [])], ud = userDoc();
  if (k === 'addCol') useCat(v);
  const patchOf = x => {
    const tog = (field, add) => { const a = new Set(x[field] || []); add ? a.add(v) : a.delete(v); return {[field]: [...a]}; };
    return k === 'addCol' ? tog('collectionIds', 1) : k === 'remCol' ? tog('collectionIds', 0) : k === 'addTag' ? tog('tagIds', 1) : k === 'addCat' ? tog('categoryIds', 1)
      : k === 'status' ? {preparationStatus: v} : k === 'fav' ? {favorite: true} : {archived: true};
  };
  try {
    for (let i = 0; i < ids.length; i += 400) { const b = M.FB.fs.batch(); ids.slice(i, i + 400).forEach(id => { const x = C.videos.get(id); if (x) b.set(ud.collection('cfVideos').doc(id), {...patchOf(x), updatedAt: now()}, {merge: true}); }); await b.commit(); }
    M.toast(`Готово: змінено ${ids.length} ${pl(ids.length, ['відео','відео','відео'])}`);
    C.bm = null; drawBm(); if (k === 'arch') C.sel = new Set(); M.render();
  } catch { M.toast('Не вдалося зберегти — спробуй ще раз'); }
}

/* --- налаштування: статуси підготовки й автоматичні категорії --- */
function stCard() {
  const cnt = {}; for (const v of C.videos.values()) { const k = v.preparationStatus || 'RAW'; cnt[k] = (cnt[k] || 0) + 1; }
  const L = prepList(), hide = C.settings.smartHide || [];
  return `<div class="card"><div class="ch"><span class="eb"><i>(05)</i> Статуси й автоматичні категорії</span></div>
  <p class="hint" style="margin-top:0">Статуси — це етап готовності відео. Назви можна змінити, порядок теж; можна додати свої. «${esc(PREP.RAW)}» і «${esc(PREP.READY)}» не видаляються: на них спираються автоматичні категорії.</p>
  <ul class="cf-stl">${L.map((x, i) => `<li><input class="in" value="${esc(x.name)}" data-cfc="stName" data-k="${esc(x.id)}" aria-label="Назва статусу"><small>${cnt[x.id] || 0}</small>
    <button class="ic" data-cfa="stMove" data-k="${esc(x.id)}" data-n="-1" ${i ? '' : 'disabled'} aria-label="Вище">↑</button><button class="ic" data-cfa="stMove" data-k="${esc(x.id)}" data-n="1" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Нижче">↓</button>
    ${PREP_FIXED.includes(x.id) ? '<span class="ic" title="Базовий статус" aria-label="Базовий статус">🔒</span>' : `<button class="ic" data-cfa="stDel" data-k="${esc(x.id)}" aria-label="Видалити статус" title="${cnt[x.id] ? `Видалити: ${cnt[x.id]} відео отримають статус «${esc(PREP.RAW)}»` : 'Видалити'}">${C.stDel === x.id ? '✓?' : '🗑'}</button>`}</li>`).join('')}</ul>
  <div class="row"><input class="in" id="cf-st-new" placeholder="Новий статус, напр. «озвучка»" data-cfe="stAdd" style="flex:1"><button class="btn gh sm" data-cfa="stAdd">＋ Додати</button></div>
  ${C.stDel ? '<p class="hint">Натисни ✓? ще раз, щоб видалити.</p>' : ''}
  <p class="hint" style="margin-top:16px">Автоматичні категорії збираються самі. Можна сховати непотрібні й перейменувати.</p>
  <ul class="cf-stl">${SMART.filter(x => x[0] !== 'all').map(([k, n, ic]) => `<li><label class="cf-chk" style="flex:none"><input type="checkbox" data-cfc="smShow" data-k="${k}" ${hide.includes(k) ? '' : 'checked'} aria-label="Показувати"></label><span class="cf-sic">${ic}</span>
    <input class="in" value="${esc(smName(k))}" placeholder="${esc(n)}" data-cfc="smName" data-k="${k}" aria-label="Назва">${k === 'recent' ? `<select data-cfc="recentDays" aria-label="Скільки днів">${[3, 7, 14, 30].map(d => `<option value="${d}" ${(+(C.settings.recentDays || 14)) === d ? 'selected' : ''}>${d} дн.</option>`).join('')}</select>` : ''}</li>`).join('')}</ul></div>`;
}
/* ---------- етап 4: соцмережі й акаунти ---------- */
// Вбудовані платформи — константи (не в базі). Свої платформи — cfPlatforms/{id}, акаунти — cfAccounts/{id}.
const PLATS = [
  ['instagram', 'Instagram', '📸', '#E1306C'], ['youtube', 'YouTube', '▶️', '#FF0000'], ['tiktok', 'TikTok', '🎵', '#111111'],
  ['telegram', 'Telegram', '✈️', '#229ED9'], ['facebook', 'Facebook', '📘', '#1877F2'], ['pinterest', 'Pinterest', '📌', '#E60023'], ['other', 'Інше', '🌐', '#6b6b6b']
];
const platList = () => [...PLATS.map(([id, name, icon, color]) => ({id, name, icon, color, builtin: true})),
  ...[...C.plats.values()].sort((a, b) => String(a.name).localeCompare(b.name, 'uk'))];
const platOf = id => platList().find(p => p.id === id) || {id, name: 'Невідома платформа', icon: '❔', color: '#999'};
const accList = () => [...C.accs.values()].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || String(a.name).localeCompare(b.name, 'uk'));
async function saveDoc(coll, id, data) {
  if (!id) { id = M.uid() + M.uid(); data.createdAt = now(); }
  await userDoc().collection(coll).doc(id).set({...data, updatedAt: now()}, {merge: true});
  return id;
}
function accCard() {
  const accs = accList(), byP = platList().map(p => [p, accs.filter(a => a.platform === p.id)]).filter(([p, a]) => a.length);
  const row = a => { const p = platOf(a.platform), col = a.color || p.color;
    return `<li class="cf-acc ${a.active === false ? 'off' : ''}" style="--lc:${esc(col)}"><span class="cf-aic">${esc(a.icon || p.icon)}</span>
    <div class="cf-ai"><b>${esc(a.name || a.handle || p.name)}</b><small>${a.handle ? esc(a.handle) : ''}${a.defaultTime ? ` · о ${esc(M.fmtT(a.defaultTime))}` : ''}${a.active === false ? ' · вимкнено' : ''}</small></div>
    <span class="sp"></span>${a.url ? `<a class="ic" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="Відкрити профіль">↗</a>` : ''}
    <button class="ic" data-cfa="acc" data-id="${esc(a.id)}" aria-label="Змінити акаунт «${esc(a.name || '')}»">✎</button></li>`; };
  const customs = [...C.plats.values()];
  return `<div class="card"><div class="ch"><span class="eb"><i>(06)</i> Соцмережі й акаунти</span><span class="sp"></span><button class="btn gh sm" data-cfa="plat">＋ Своя платформа</button><button class="btn sm" data-cfa="acc">＋ Акаунт</button></div>
  ${byP.length ? byP.map(([p, a]) => `<div class="cf-pg"><div class="cf-ph2" style="--lc:${esc(p.color)}"><span>${esc(p.icon)}</span>${esc(p.name)}<em>${a.length}</em></div><ul class="list cf-al">${a.map(row).join('')}</ul></div>`).join('')
    : '<p class="empty">Ще немає акаунтів. Додай свої сторінки в Instagram, YouTube, TikTok тощо — потім кожну публікацію в календарі можна буде привʼязати до потрібного акаунта.</p>'}
  ${customs.length ? `<div class="cf-chips" style="margin-top:10px"><span class="hint" style="margin:0">Свої платформи:</span>${customs.map(p => `<button class="cf-chip" data-cfa="plat" data-id="${esc(p.id)}">${esc(p.icon || '🌐')} ${esc(p.name)} ✎</button>`).join('')}</div>` : ''}
  <p class="hint">Кабінет нічого не публікує сам і не підключається до соцмереж — тут лише твій довідник: куди, о котрій і з якими хештегами планувати.</p></div>`;
}
function drawAcc() {
  let el = document.getElementById('cfacc');
  if (!C.acc) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cfacc'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  const A = C.acc;
  if (A.kind === 'plat') {
    const x = A.id ? C.plats.get(A.id) || {} : {}; if (A.color === undefined) A.color = x.color || COLC[(C.plats.size + 7) % COLC.length];
    const used = A.id ? accList().filter(a => a.platform === A.id).length : 0;
    el.innerHTML = `<div class="cf-mbox cf-small"><div class="cf-mh"><b>${A.id ? 'Змінити платформу' : 'Своя платформа'}</b><span class="sp"></span><button class="ic" data-cfa="accClose" aria-label="Закрити">×</button></div><div class="cf-vbody cf-df">
    <label>Назва<input class="in" id="cf-a-name" value="${esc(A._name ?? x.name ?? '')}" placeholder="Напр. Threads, VK Video, Likee"></label>
    <label>Іконка<input class="in cf-emoi" id="cf-a-icon" value="${esc(A._icon ?? x.icon ?? '')}" placeholder="🧵" maxlength="8"></label>${emoBox('cf-a-icon', 'cf-a-name')}
    ${palHtml(A.color)}
    <div class="row"><button class="btn" data-cfa="platSave">Зберегти</button>${A.id ? `<span class="sp"></span>${used ? `<small class="hint" style="margin:0">Видалити не можна: є ${used} ${pl(used, ['акаунт','акаунти','акаунтів'])}</small>` : A.del ? '<button class="btn acc sm" data-cfa="platDel">Так, видалити</button>' : '<button class="btn gh sm" data-cfa="platDel">Видалити</button>'}` : ''}</div></div></div>`;
    emoScan(); return;
  }
  const x = A.id ? C.accs.get(A.id) || {} : {};
  if (A.platform === undefined) { A.platform = x.platform || 'instagram'; A.color = x.color || ''; A.active = x.active !== false; }
  const p = platOf(A.platform), v = (k, d = '') => esc(A['_' + k] ?? x[k] ?? d);
  el.innerHTML = `<div class="cf-mbox"><div class="cf-mh"><b>${A.id ? 'Змінити акаунт' : 'Новий акаунт'}</b><span class="sp"></span><button class="ic" data-cfa="accClose" aria-label="Закрити">×</button></div><div class="cf-vbody cf-df">
  <div><span class="cf-lab">Платформа</span><div class="cf-chips">${platList().map(q => `<button class="cf-chip ${A.platform === q.id ? 'on' : ''}" data-cfa="accPlat" data-v="${esc(q.id)}">${esc(q.icon)} ${esc(q.name)}</button>`).join('')}</div></div>
  <div class="g2"><label>Назва (для себе)<input class="in" id="cf-a-name" value="${v('name')}" placeholder="Напр. Pie my Dog — основний"></label>
  <label>Нік / канал<input class="in" id="cf-a-handle" value="${v('handle')}" placeholder="@piemydog"></label></div>
  <label>Посилання на профіль<input class="in" id="cf-a-url" value="${v('url')}" placeholder="https://instagram.com/…" inputmode="url"></label>
  <div class="g2"><label>Час публікації за замовчуванням${M.tmInput('cf-a-time', A._defaultTime ?? x.defaultTime ?? '')}</label>
  <label>Іконка<input class="in cf-emoi" id="cf-a-icon" value="${v('icon')}" placeholder="${esc(p.icon)}" maxlength="8"></label></div>${emoBox('cf-a-icon', 'cf-a-name')}
  ${palHtml(A.color || p.color)}
  <label>Хештеги за замовчуванням<textarea id="cf-a-tags" rows="2" placeholder="#aicartoon #reels #animation">${v('defaultHashtags')}</textarea></label>
  <label>Шаблон підпису<textarea id="cf-a-cap" rows="4" placeholder="{назва}&#10;&#10;{хештеги}">${v('captionTemplate')}</textarea></label>
  <p class="hint" style="margin:-4px 0 0">У шаблоні можна писати <b>{назва}</b> і <b>{хештеги}</b> — під час планування вони підставляться самі.</p>
  <label class="cf-chk"><input type="checkbox" id="cf-a-act" ${A.active ? 'checked' : ''}> активний (показувати під час планування)</label>
  <div class="row"><button class="btn" data-cfa="accSave">Зберегти</button>${A.id ? `<span class="sp"></span>${A.del ? '<button class="btn acc sm" data-cfa="accDel">Так, видалити</button>' : '<button class="btn gh sm" data-cfa="accDel">Видалити</button>'}` : ''}</div>
  ${A.id && A.del ? '<p class="hint">Якщо акаунт просто більше не використовуєш — краще зняти «активний»: тоді він зникне з планування, але лишиться в історії публікацій.</p>' : ''}</div></div>`;
  emoScan();
}
const palHtml = cur => `<div><span class="cf-lab">Колір</span><div class="cf-pal">${COLC.map(cc => `<button class="${cur === cc ? 'on' : ''}" style="background:${cc}" data-cfa="accColor" data-v="${cc}" aria-label="Колір ${cc}"></button>`).join('')}<input type="color" data-cfc="accColor" value="${esc(cur || '#6b6b6b')}" aria-label="Свій колір"></div></div>`;
const keepAcc = () => { if (!C.acc) return; ['name','handle','url','time','icon','tags','cap'].forEach(k => { const el = document.getElementById('cf-a-' + k); if (el) C.acc['_' + ({time: 'defaultTime', tags: 'defaultHashtags', cap: 'captionTemplate'}[k] || k)] = k === 'time' ? el.dataset.v || '' : el.value; }); const a = document.getElementById('cf-a-act'); if (a) C.acc.active = a.checked; };

/* ---------- етап 5: публікації й великий календар ---------- */
// Єдине джерело публікацій: users/{uid}/cfPublications/{id}. Блог, «Сьогодні», календар праворуч і «Усі завдання»
// читають їх через CF.postsOn(d) — без копій у даних Блогу.
const FC_VER = '6.1.19';   // фіксована версія FullCalendar (MIT), не latest
const FC_SRC = `https://cdn.jsdelivr.net/npm/fullcalendar@${FC_VER}/index.global.min.js`;
const FC_LOC = `https://cdn.jsdelivr.net/npm/@fullcalendar/core@${FC_VER}/locales/uk.global.min.js`;
const PSTAT = {DRAFT: ['Чернетка', '#9a8f84'], SCHEDULED: ['Заплановано', '#5b8cc9'], PUBLISHED: ['Опубліковано', '#386641'], CANCELLED: ['Скасовано', '#a22522']};
const PLKEY = {instagram: 'ig', youtube: 'yt', telegram: 'tg', tiktok: 'tt', facebook: 'fb', pinterest: 'pi'};
const CMODES = [['month', 'Місяць', 'dayGridMonth'], ['week', 'Тиждень', 'timeGridWeek'], ['day', 'День', 'timeGridDay'], ['list', 'Список', 'listMonth'], ['exp', 'Розгорнутий', 'dayGridWeek']];
const todayK = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dK = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tK = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

// Публікації, акаунти й платформи слухаємо одразу після входу — вони потрібні й поза Content Factory
let gUid = null, gUnsub = [];
function globalListen() {
  const u = M.FB && M.FB.user, uid = u && M.FB.fs ? u.uid : null;
  if (uid === gUid) return;
  gUnsub.forEach(f => { try { f(); } catch {} }); gUnsub = []; gUid = uid;
  C.pubs.clear(); C.accs.clear(); C.plats.clear();
  if (!uid) return;
  const ud = M.FB.fs.collection('users').doc(uid);
  for (const [coll, map] of [['cfPublications', C.pubs], ['cfAccounts', C.accs], ['cfPlatforms', C.plats]])
    gUnsub.push(ud.collection(coll).onSnapshot(s => {
      dSnap++;
      s.docChanges().forEach(ch => { if (ch.type === 'removed') map.delete(ch.doc.id); else map.set(ch.doc.id, {id: ch.doc.id, ...ch.doc.data()}); });
      pubsChanged();
    }, () => {}));
}
let pcT = null;
function pubsChanged() {
  clearTimeout(pcT);
  pcT = setTimeout(() => {
    if (FC) FC.refetchEvents();
    if (C.acc) { keepAcc(); drawAcc(); }
    if (C.pub && !document.querySelector('#cfpub :focus')) drawPub();
    M.safeRender();
  }, 60);
}
const shortT = t => { t = String(t || ''); const m = t.match(/^(?:[^\s_]+[\s_]+){0,2}[^\s_]+/); let r = m ? m[0] : t; if (r.length > 28) r = r.slice(0, 26).replace(/[\s_-]+$/, ''); return r.length < t.length ? r + '…' : r; };
const pubTitle = p => p.title || (C.videos.get(p.videoId) ? title(C.videos.get(p.videoId)) : p.videoTitle) || 'Публікація';
const pubAcc = p => C.accs.get(p.accountId);
const pubColor = p => { const a = pubAcc(p); return (a && a.color) || platOf(p.platform || 'other').color; };
function postsOn(d) {
  const out = [];
  for (const p of C.pubs.values()) if (p.date === d && p.status !== 'CANCELLED') {
    const a = pubAcc(p);
    out.push({id: 'cf:' + p.id, cf: p.id, t: shortT(pubTitle(p)), pl: PLKEY[p.platform] || 'ot', pub: p.status === 'PUBLISHED', tm: p.time || '', acc: a ? (a.name || a.handle || '') : '', draft: p.status === 'DRAFT'});
  }
  return out.sort((x, y) => (x.tm || '99').localeCompare(y.tm || '99'));
}
const pubDates = () => [...new Set([...C.pubs.values()].filter(p => p.status !== 'CANCELLED').map(p => p.date))];
async function pubWrite(id, patch, action) {
  const p = id ? C.pubs.get(id) : null, h = (p && p.history) || [];
  const data = {...patch, updatedAt: now()};
  if (action) data.history = [...h, {at: now(), a: action, ...(action === 'move' && p ? {from: `${p.date} ${p.time || ''}`.trim()} : {})}].slice(-50);
  if (!id) { id = M.uid() + M.uid(); data.createdAt = now(); data.tz = 'Asia/Jerusalem'; }
  if (p) Object.assign(p, data);   // одразу в памʼяті, щоб календар не «стрибав»
  await userDoc().collection('cfPublications').doc(id).set(data, {merge: true});
  return id;
}
function setPub(id, on) {
  const p = C.pubs.get(id); if (!p) return;
  pubWrite(id, on ? {status: 'PUBLISHED', publishedAt: now()} : {status: 'SCHEDULED', publishedAt: null}, on ? 'published' : 'unpublished').catch(() => M.toast('Не вдалося зберегти'));
  pubsChanged();
}
const defAcc = () => { const act = accList().filter(a => a.active !== false), last = C.settings.lastAccountId; return act.find(a => a.id === last) || act[0] || null; };
const capFill = (tpl, name, tags) => String(tpl || '').replace(/\{назва\}/g, name).replace(/\{хештеги\}/g, tags || '').trim();
async function pubFromVideo(videoId, date, time) {
  const v = C.videos.get(videoId), a = defAcc();
  if (a && [...C.pubs.values()].some(p => p.videoId === videoId && p.accountId === a.id && p.date === date && p.status !== 'CANCELLED')) return M.toast('Це відео вже заплановане на цей день у цей акаунт');
  const name = v ? title(v) : '';
  const id = await pubWrite(null, {videoId, videoTitle: name, accountId: a ? a.id : null, platform: a ? a.platform : 'other', date, time: time || (a && a.defaultTime) || '',
    status: 'SCHEDULED', title: '', hashtags: a ? a.defaultHashtags || '' : '', caption: a ? capFill(a.captionTemplate, name, a.defaultHashtags) : ''}, 'created');
  M.toast(a ? `Заплановано в ${a.name || a.handle}` : 'Заплановано. Додай акаунти в Налаштуваннях, щоб обирати, куди публікувати');
  return id;
}

/* --- FullCalendar: монтуємо один раз і переносимо між перемальовуваннями сторінки --- */
let FC = null, fcEl = null, fcLoad = null, fcDrag = null;
function fcLoadLib() {
  if (window.FullCalendar) return Promise.resolve();
  if (!fcLoad) dlog('вантажу календар');
  if (!fcLoad) fcLoad = M.loadJs(FC_SRC).then(() => M.loadJs(FC_LOC).catch(() => {})).catch(e => { fcLoad = null; throw e; });
  return fcLoad;
}
const modeOf = k => CMODES.find(m => m[0] === k) || CMODES[0];
function fcMount() {
  const slot = document.getElementById('cf-fc-slot'); if (!slot) return;
  if (fcEl && slot.contains(fcEl)) return;
  if (!window.FullCalendar) {
    if (!slot.dataset.ld) { slot.dataset.ld = '1'; slot.innerHTML = '<p class="hint" style="padding:20px">Календар завантажується…</p>'; }
    fcLoadLib().then(fcMount).catch(() => { const s2 = document.getElementById('cf-fc-slot'); if (s2) s2.innerHTML = '<p class="cf-err">Не вдалося завантажити календар. Перевір інтернет і онови сторінку.</p>'; });
    return;
  }
  if (!fcEl) {
    fcEl = document.createElement('div'); fcEl.className = 'cf-fc';
    slot.replaceChildren(fcEl);
    FC = new FullCalendar.Calendar(fcEl, {
      locale: 'uk', firstDay: 1, initialView: modeOf(C.calMode).at(2), height: 'auto',
      headerToolbar: {left: 'prev,next today', center: 'title', right: ''}, buttonText: {today: 'Сьогодні'},
      editable: true, droppable: true, eventDurationEditable: false, eventDisplay: 'block', dayMaxEvents: false, nowIndicator: true,
      slotLabelContent: a => M.fmtT(tK(a.date)), eventTimeFormat: {hour: '2-digit', minute: '2-digit', hour12: M.h12()}, defaultTimedEventDuration: '01:30',
      slotMinTime: '06:00:00', slotMaxTime: '24:00:00', scrollTime: '08:00:00', allDayText: 'без часу', noEventsText: 'Немає публікацій',
      events: (info, ok) => ok(fcEvents()),
      eventContent: arg => ({html: evHtml(arg.event, arg.view.type)}),
      eventClick: i => { i.jsEvent.preventDefault(); if (i.jsEvent.target.closest('.cf-evdel')) return; openPub(i.event.id); },
      dateClick: i => openPubNew(dK(i.date), i.allDay ? '' : tK(i.date)),
      eventDrop: i => { const p = C.pubs.get(i.event.id); if (!p) return i.revert();
        const time = i.event.allDay ? (i.oldEvent.allDay ? p.time || '' : '') : tK(i.event.start);
        pubWrite(p.id, {date: dK(i.event.start), time}, 'move').then(() => M.toast('Перенесено')).catch(() => { i.revert(); M.toast('Не вдалося перенести'); }); },
      eventReceive: i => { const vid = i.event.extendedProps.videoId, st = i.event.start, allDay = i.event.allDay; i.event.remove(); if (vid) pubFromVideo(vid, dK(st), allDay ? '' : tK(st)); },
      datesSet: () => { const t = document.querySelector('.cf-ctitle'); if (t) t.textContent = FC ? FC.view.title : ''; }
    });
    FC.render();
    if (!isPhone()) fcDrag = new FullCalendar.Draggable(document.body, {itemSelector: '[data-dv]', eventData: el => ({title: el.dataset.t || '', create: true, extendedProps: {videoId: el.dataset.dv}})});
  } else { slot.replaceChildren(fcEl); requestAnimationFrame(() => FC && FC.updateSize()); }
}
new MutationObserver(() => { const s = document.getElementById('cf-fc-slot'); if (s && !(fcEl && s.contains(fcEl))) fcMount(); }).observe(document.body, {childList: true, subtree: true});
function fcEvents() {
  return [...C.pubs.values()].filter(p => p.date && (p.status !== 'CANCELLED' || C.calCancel)).map(p => {
    const col = pubColor(p);
    return {id: p.id, title: pubTitle(p), start: p.time ? `${p.date}T${p.time}:00` : p.date, allDay: !p.time, backgroundColor: col, borderColor: col,
      textColor: '#fff', classNames: ['cf-ev', 'st-' + (p.status || 'SCHEDULED').toLowerCase()], extendedProps: {pid: p.id}};
  });
}
function evHtml(ev, vt) {
  const p = C.pubs.get(ev.id); if (!p) return esc(ev.title);
  const a = pubAcc(p), pf = platOf(p.platform || 'other'), v = C.videos.get(p.videoId);
  const tg = vt.startsWith('timeGrid'), big = C.calMode === 'exp' || (C.calThumbs && vt !== 'listMonth' && true), st = p.status || 'SCHEDULED';
  const th = big && p.videoId ? `<span class="cf-evth">${v ? thumbHtml(v) : '<span class="cf-ph">🎬</span>'}</span>` : '';
  const who = `${esc(a ? a.icon || platOf(a.platform).icon : pf.icon)} ${esc(a ? a.name || a.handle : pf.name)}`;
  return `<span class="cf-evb ${big ? 'big' : ''} ${tg ? 'tg' : ''}" title="${esc(pubTitle(p))}">${th}<span class="cf-evx"><b>${st === 'PUBLISHED' ? '✓ ' : st === 'DRAFT' ? '✎ ' : ''}${p.time ? `<time>${esc(M.fmtT(p.time))}</time> ` : ''}${esc(shortT(pubTitle(p)))}</b>${big || tg || vt === 'listMonth' ? `<small>${who}${st !== 'SCHEDULED' ? ' · ' + PSTAT[st][0].toLowerCase() : ''}</small>` : ''}</span><button class="cf-evdel" data-cfa="pubX" data-id="${esc(p.id)}" aria-label="Прибрати з календаря" title="Прибрати з календаря">×</button></span>`;
}
function calSet(mode) {
  C.calMode = mode; try { localStorage.setItem('kab:cf:cal', mode); } catch {}
  if (FC) { FC.changeView(modeOf(mode)[2]); FC.setOption('height', mode === 'week' || mode === 'day' ? 760 : 'auto'); FC.refetchEvents(); }
  M.render();
}

/* --- вкладка «Календар» --- */
function calVids() {
  const sel = C.calSel, vids = [...C.videos.values()].filter(v => !v.archived);
  let list;
  if (sel.startsWith('f:')) list = vids.filter(v => v.driveFolderId === sel.slice(2) || (v.rootFolderIds || []).includes(sel.slice(2)));
  else if (sel === 'unplanned') { const used = new Set([...C.pubs.values()].filter(p => p.status !== 'CANCELLED').map(p => p.videoId)); list = vids.filter(v => !used.has(v.id)); }
  else if (SMART.some(s => s[0] === sel)) list = [...C.videos.values()].filter(SMART.find(s => s[0] === sel)[3]);
  else if (C.cols.get(sel)) { const ids = colDesc(sel); list = vids.filter(v => (v.collectionIds || []).some(x => ids.has(x))); }
  else list = vids;
  const q = C.calQ.trim().toLowerCase();
  if (q) list = list.filter(v => title(v).toLowerCase().includes(q) || String(v.originalFileName || '').toLowerCase().includes(q));
  return list.sort((a, b) => String(b.driveCreatedAt || b.importedAt || '').localeCompare(String(a.driveCreatedAt || a.importedAt || '')));
}
/* --- календар для телефона: без FullCalendar (на iPhone він «кладе» сторінку) --- */
function phoneCal() {
  const mc = C.mcal || (C.mcal = {m: todayK().slice(0, 7), d: todayK()});
  const [y, m] = mc.m.split('-').map(Number), days = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7, t0 = todayK();
  const byD = {};
  for (const p of C.pubs.values()) if (p.date && (p.status !== 'CANCELLED' || C.calCancel)) (byD[p.date] = byD[p.date] || []).push(p);
  const mt = new Date(y, m - 1, 1).toLocaleDateString('uk', {month: 'long', year: 'numeric'});
  const cells = [...Array(off)].map(() => '<span></span>').join('') + [...Array(days)].map((_, i) => {
    const d = `${mc.m}-${String(i + 1).padStart(2, '0')}`, ps = byD[d] || [];
    return `<button class="cf-md ${d === t0 ? 'td' : ''} ${d === mc.d ? 'on' : ''} ${C.pickV ? 'pick' : ''}" data-cfa="mDay" data-d="${d}" aria-label="${i + 1}${ps.length ? ', публікацій: ' + ps.length : ''}"><b>${i + 1}</b><i>${ps.slice(0, 4).map(p => `<em style="background:${esc(pubColor(p))}"></em>`).join('')}</i></button>`;
  }).join('');
  const list = (byD[mc.d] || []).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const dl = new Date(mc.d + 'T12:00').toLocaleDateString('uk', {weekday: 'long', day: 'numeric', month: 'long'});
  const pv = C.pickV && C.videos.get(C.pickV);
  return `${pv ? `<div class="cf-sync on"><span>Обери день для «${esc(shortT(title(pv)))}»</span><span class="sp"></span><button class="ic" data-cfa="pickX" aria-label="Скасувати">×</button></div>` : ''}
  <div class="card cf-mcal"><div class="cf-mh2"><button class="ic" data-cfa="mMon" data-k="-1" aria-label="Попередній місяць">‹</button><b>${esc(mt)}</b><button class="ic" data-cfa="mMon" data-k="1" aria-label="Наступний місяць">›</button></div>
  <div class="cf-mg">${['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(x => `<small>${x}</small>`).join('')}${cells}</div>
  <div class="cf-mlh"><b>${esc(dl)}</b><span class="sp"></span><button class="btn sm" data-cfa="mNew">＋ Публікація</button></div>
  ${list.length ? `<ul class="cf-ml">${list.map(p => { const a = pubAcc(p), st = p.status || 'SCHEDULED', v = C.videos.get(p.videoId); return `<li>${v ? `<button class="cf-mlth" data-cfa="open" data-id="${esc(v.id)}" aria-label="Переглянути відео">${thumbHtml(v)}<i>▶</i></button>` : ''}<button data-cfa="pubOpen" data-id="${esc(p.id)}" style="--lc:${esc(pubColor(p))}"><time>${p.time ? esc(M.fmtT(p.time)) : '—'}</time><span><b>${st === 'PUBLISHED' ? '✓ ' : st === 'DRAFT' ? '✎ ' : ''}${esc(shortT(pubTitle(p)))}</b><small>${esc(a ? (a.icon || platOf(a.platform).icon) + ' ' + (a.name || a.handle) : platOf(p.platform || 'other').name)}${st !== 'SCHEDULED' ? ' · ' + PSTAT[st][0].toLowerCase() : ''}</small></span></button></li>`; }).join('')}</ul>` : '<p class="empty">Немає публікацій на цей день</p>'}
  <label class="cf-chk" style="margin-top:8px"><input type="checkbox" data-cfc="calCancel" ${C.calCancel ? 'checked' : ''}> показувати скасовані</label></div>
  ${agenda()}`;
}
// найближчі публікації з мініатюрами — щоб одразу було видно, що і коли виходить
function agenda() {
  const t0 = todayK(), up = [...C.pubs.values()].filter(p => p.date >= t0 && p.status !== 'CANCELLED' && p.status !== 'PUBLISHED').sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99'))).slice(0, 12);
  if (!up.length) return '';
  return `<div class="card" style="margin-top:14px"><div class="cf-sh"><b>Найближчі публікації</b></div><div class="cf-ag">${up.map(p => { const v = C.videos.get(p.videoId), a = pubAcc(p);
    const dl = new Date(p.date + 'T12:00').toLocaleDateString('uk', {weekday: 'short', day: 'numeric', month: 'short'});
    return `<div class="cf-agi" style="--lc:${esc(pubColor(p))}">${v ? `<button class="cf-agth" data-cfa="open" data-id="${esc(v.id)}" aria-label="Переглянути відео">${thumbHtml(v)}<i>▶</i></button>` : '<span class="cf-agth"><span class="cf-ph">🎬</span></span>'}
    <button class="cf-agt" data-cfa="pubOpen" data-id="${esc(p.id)}"><b>${esc(dl)}${p.time ? ' · ' + esc(M.fmtT(p.time)) : ''}</b><small>${esc(a ? (a.icon || platOf(a.platform).icon) + ' ' + (a.name || a.handle) : platOf(p.platform || 'other').name)}</small></button></div>`; }).join('')}</div></div>`;
}
function phoneVids() {
  const list = calVids(), cntP = id => [...C.pubs.values()].filter(p => p.videoId === id && p.status !== 'CANCELLED').length;
  return `<div class="card cf-cv" style="margin-top:14px"><div class="cf-sh"><b>Відео <small>${list.length}</small></b></div>
  <input class="in" data-cfi="calQ" value="${esc(C.calQ)}" placeholder="Пошук відео" aria-label="Пошук відео">
  <p class="hint" style="margin:6px 2px">Натисни «Запланувати», а потім день у календарі.</p>
  <ul class="cf-dvl">${list.slice(0, C.calLim).map(v => { const n = cntP(v.id); return `<li class="cf-dvr ${C.pickV === v.id ? 'on' : ''}"><span class="cf-dvth">${thumbHtml(v)}</span><div><b>${esc(shortT(title(v)))}</b><small>${v.durationMs ? fmtDur(v.durationMs) : ''}${n ? ` · 📅 ${n}` : ''}</small></div><button class="btn ${C.pickV === v.id ? '' : 'gh'} sm" data-cfa="pickV" data-id="${esc(v.id)}">${C.pickV === v.id ? 'Обери день ↑' : 'Запланувати'}</button></li>`; }).join('') || '<li class="empty">Немає відео</li>'}</ul>
  ${list.length > C.calLim ? `<button class="btn gh sm" data-cfa="calMore" style="margin-top:8px">Показати ще (${list.length - C.calLim})</button>` : ''}</div>`;
}
function calView() {
  if (isPhone()) return phoneCal() + phoneVids();
  const s = C.settings, full = C.calFull, left = full && s.calLeft !== false, mid = s.calMid !== false, sel = C.calSel;
  const cntP = id => [...C.pubs.values()].filter(p => p.videoId === id && p.status !== 'CANCELLED').length;
  const si = (k, ic, n, extra = '') => `<button class="cf-si ${sel === k ? 'on' : ''}" data-cfa="calSel" data-k="${esc(k)}" ${extra}><span class="cf-sic">${ic}</span><span class="cf-snm">${esc(n)}</span></button>`;
  const folders = [...C.folders.values()].filter(f => f.active !== false);
  const list = calVids();
  const vrow = v => { const n = cntP(v.id); return `<li class="cf-dvr" data-dv="${esc(v.id)}" data-t="${esc(title(v))}" title="Перетягни на день у календарі"><span class="cf-dvth">${thumbHtml(v)}</span><div><b title="${esc(title(v))}">${esc(shortT(title(v)))}</b><small>${v.durationMs ? fmtDur(v.durationMs) + ' · ' : ''}${esc(PREP[v.preparationStatus || 'RAW'] || '')}${n ? ` · 📅 ${n}` : ''}</small></div><button class="btn gh sm" data-cfa="pubNewV" data-id="${esc(v.id)}">Запланувати</button></li>`; };
  const selOpts = [['all', '🎞️ Усі відео'], ['unplanned', '🗓 Ще не заплановані'], ['ready', '✅ Готові до публікації'], ['recent', '🆕 Нещодавно додані'], ['fav', '★ Обране'],
    ...colTree().map(([x, d]) => [x.id, `${'  '.repeat(d)}${x.icon || '📁'} ${x.name}`]), ...folders.map(f => ['f:' + f.googleDriveFolderId, '📂 ' + f.name])];
  return `<div class="cf-calw ${full ? 'full' : ''} ${left ? '' : 'nol'} ${mid ? '' : 'nom'}">
  ${left ? `<aside class="card cf-side cf-cl"><div class="cf-sh"><b>Категорії</b><button class="ic" data-cfa="calPanel" data-k="calLeft" aria-label="Сховати панель категорій" title="Сховати">⟨</button></div>
    ${si('all', '🎞️', 'Усі відео')}${si('unplanned', '🗓', 'Ще не заплановані')}${si('ready', '✅', 'Готові до публікації')}${si('recent', '🆕', 'Нещодавно додані')}${si('fav', '★', 'Обране')}
    ${C.cols.size ? `<div class="cf-sh"><b>Мої категорії</b></div>${colTree().map(([x, d]) => `<button class="cf-si ${sel === x.id ? 'on' : ''}" data-cfa="calSel" data-k="${esc(x.id)}" style="--lc:${esc(x.color || '#999')};padding-left:${10 + d * 16}px"><i></i><span class="cf-sic">${esc(x.icon || '')}</span><span class="cf-snm">${esc(x.name)}</span></button>`).join('')}` : ''}
    ${folders.length ? `<div class="cf-sh"><b>Колекції (папки)</b></div>${folders.map(f => si('f:' + f.googleDriveFolderId, '📁', f.name)).join('')}` : ''}</aside>` : ''}
  ${mid ? `<aside class="card cf-cv"><div class="cf-sh"><b>Відео <small>${list.length}</small></b><button class="ic" data-cfa="calPanel" data-k="calMid" aria-label="Сховати панель відео" title="Сховати">⟨</button></div>
    ${!left ? `<select class="in" data-cfc="calSel" aria-label="Категорія" style="margin-bottom:6px">${selOpts.map(([k, n]) => `<option value="${esc(k)}" ${sel === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}
    <input class="in" data-cfi="calQ" value="${esc(C.calQ)}" placeholder="Пошук відео" aria-label="Пошук відео">
    <p class="hint" style="margin:6px 2px">Перетягни відео на день або натисни «Запланувати».</p>
    <ul class="cf-dvl">${list.slice(0, C.calLim).map(vrow).join('') || '<li class="empty">Немає відео</li>'}</ul>
    ${list.length > C.calLim ? `<button class="btn gh sm" data-cfa="calMore" style="margin-top:8px">Показати ще (${list.length - C.calLim})</button>` : ''}</aside>` : ''}
  <section class="card cf-cmain2"><div class="cf-ctool">
    ${full && !left ? '<button class="btn gh sm" data-cfa="calPanel" data-k="calLeft" title="Показати категорії">⟩ Категорії</button>' : ''}${!mid ? '<button class="btn gh sm" data-cfa="calPanel" data-k="calMid" title="Показати відео">⟩ Відео</button>' : ''}
    <div class="seg cf-cm">${CMODES.map(([k, n]) => `<button class="${C.calMode === k ? 'on' : ''}" data-cfa="calMode" data-k="${k}">${n}</button>`).join('')}</div>
    <span class="sp"></span>
    ${C.calMode !== 'exp' && C.calMode !== 'list' ? `<label class="cf-chk"><input type="checkbox" data-cfc="calThumbs" ${C.calThumbs ? 'checked' : ''}> мініатюри</label>` : ''}
    <label class="cf-chk"><input type="checkbox" data-cfc="calCancel" ${C.calCancel ? 'checked' : ''}> скасовані</label>
    <button class="btn gh sm" data-cfa="calFull" title="${full ? 'Згорнути' : 'Календар на весь екран: категорії, відео й календар разом'}">${full ? '✕ Згорнути' : '⛶ Великий екран'}</button>
    <button class="btn sm" data-cfa="pubNew">＋ Публікація</button></div>
    <div id="cf-fc-slot" class="cf-fcs ${C.calThumbs || C.calMode === 'exp' ? 'thumbs' : ''} m-${C.calMode}"></div>
    <p class="hint">Клік по дню — нова публікація, по публікації — деталі. Публікації можна перетягувати між днями. Вони одразу видно в Блозі, у «Сьогодні», календарі праворуч і в «Усіх завданнях».</p></section></div>`;
}

/* --- вікно публікації --- */
function openPub(id) { C.pub = {id}; drawPub(); }
function openPubNew(date, time, videoId) { const a = defAcc(); C.pub = {id: null, date: date || todayK(), time: time ?? '', videoId: videoId || '', accountId: a ? a.id : '', status: 'SCHEDULED'}; drawPub(); }
function keepPub() {
  const P = C.pub; if (!P) return; const g = k => document.getElementById('cf-p-' + k);
  ['date', 'title', 'caption', 'hashtags', 'notes'].forEach(k => { if (g(k)) P['_' + k] = g(k).value; });
  if (g('time')) P._time = g('time').dataset.v || '';
  ['video', 'acc'].forEach(k => { if (g(k)) P['_' + k] = g(k).value; });
}
function drawPub() {
  let el = document.getElementById('cfpub');
  if (!C.pub) { if (el) el.remove(); return; }
  const P = C.pub, x = P.id ? C.pubs.get(P.id) : null;
  if (P.id && !x) { C.pub = null; if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cfpub'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  const val = (k, d = '') => P['_' + k] ?? (x ? x[k] : P[k]) ?? d;
  const vid = P._video ?? (x ? x.videoId : P.videoId) ?? '', accId = P._acc ?? (x ? x.accountId : P.accountId) ?? '', st = P.status && !x ? P.status : P._status || (x && x.status) || 'SCHEDULED';
  const v = C.videos.get(vid), acc = C.accs.get(accId);
  const vids = [...C.videos.values()].filter(y => !y.archived || y.id === vid).sort((a, b) => title(a).localeCompare(title(b), 'uk'));
  const accs = accList().filter(a => a.active !== false || a.id === accId);
  const hist = x && x.history ? x.history.slice(-6).reverse() : [];
  const HA = {created: 'створено', move: 'перенесено', published: 'позначено опублікованим', unpublished: 'повернуто в план', cancelled: 'скасовано', restored: 'відновлено', edited: 'змінено'};
  el.innerHTML = `<div class="cf-mbox"><div class="cf-mh"><b>${x ? 'Публікація' : 'Нова публікація'}</b>${x ? `<span class="cf-pst" style="--lc:${PSTAT[x.status || 'SCHEDULED'][1]}">${PSTAT[x.status || 'SCHEDULED'][0]}</span>` : ''}<span class="sp"></span>${x ? '<button class="btn gh sm" data-cfa="pubDel" title="Прибрати з календаря">🗑 Прибрати</button>' : ''}<button class="ic" data-cfa="pubClose" aria-label="Закрити">×</button></div><div class="cf-vbody cf-df">
  <div class="cf-pv">${v ? `<button class="cf-pvth" data-cfa="open" data-id="${esc(v.id)}" aria-label="Переглянути відео"><span class="cf-th">${thumbHtml(v)}</span></button>` : '<span class="cf-pvth cf-ph">🎬</span>'}
  <label style="flex:1">Відео<select id="cf-p-video" data-cfc="pubRe"><option value="">— без відео —</option>${vids.map(y => `<option value="${esc(y.id)}" ${y.id === vid ? 'selected' : ''}>${esc(shortT(title(y)))}</option>`).join('')}</select>
  ${x && x.videoId && !v ? `<small class="cf-err" style="margin:0">Файл недоступний: «${esc(x.videoTitle || '')}». Історія публікації збережена.</small>` : ''}</label></div>
  <div class="g2"><label>Дата<input class="in" type="date" id="cf-p-date" value="${esc(val('date'))}"></label><label>Час${M.tmInput('cf-p-time', val('time'))}</label></div>
  <label>Акаунт<select id="cf-p-acc" data-cfc="pubAcc"><option value="">— не обрано —</option>${accs.map(a => `<option value="${esc(a.id)}" ${a.id === accId ? 'selected' : ''}>${esc(platOf(a.platform).icon)} ${esc(platOf(a.platform).name)} · ${esc(a.name || a.handle)}</option>`).join('')}</select>
  ${!accList().length ? '<small class="hint" style="margin:0">Акаунти додаються в Content Factory → Налаштування.</small>' : ''}</label>
  <div><span class="cf-lab">Статус</span><div class="cf-chips">${Object.entries(PSTAT).filter(([k]) => x || k !== 'CANCELLED').map(([k, [n]]) => `<button class="cf-chip ${st === k ? 'on' : ''}" data-cfa="pubSt" data-v="${k}">${n}</button>`).join('')}</div></div>
  <label>Назва (якщо інша, ніж у відео)<input class="in" id="cf-p-title" value="${esc(val('title'))}" placeholder="${esc(v ? title(v) : 'Напр. Різдвяний рілс')}"></label>
  <label>Підпис<textarea id="cf-p-caption" rows="4" placeholder="Текст під публікацією">${esc(val('caption'))}</textarea></label>
  ${acc && acc.captionTemplate ? '<div class="row" style="margin-top:-4px"><button class="btn gh sm" data-cfa="pubTpl">Заповнити з шаблону акаунта</button></div>' : ''}
  <label>Хештеги<textarea id="cf-p-hashtags" rows="2" placeholder="#aicartoon #reels">${esc(val('hashtags'))}</textarea></label>
  <label>Нотатки<textarea id="cf-p-notes" rows="2" placeholder="Для себе">${esc(val('notes'))}</textarea></label>
  <div class="row" style="flex-wrap:wrap"><button class="btn" data-cfa="pubSave">${x ? 'Зберегти' : 'Запланувати'}</button>
  ${x ? '<span class="sp"></span><button class="btn gh sm" data-cfa="pubDel">🗑 Прибрати з календаря</button>' : ''}</div>
  ${hist.length ? `<details class="cf-adv"><summary>Історія</summary><ul class="cf-hist">${hist.map(h => `<li>${fmtWhen(h.at)} — ${HA[h.a] || esc(h.a)}${h.from ? ` (було ${esc(h.from)})` : ''}</li>`).join('')}</ul></details>` : ''}
  </div></div>`;
}

/* --- прибрати публікацію з можливістю повернути --- */
let undoT = null;
function undoBar(text, fn) {
  let el = document.getElementById('cfundo'); if (!el) { el = document.createElement('div'); el.id = 'cfundo'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(text)}</span><button data-cfa="undo">Повернути</button><button class="ic" data-cfa="undoX" aria-label="Закрити">×</button>`;
  C.undo = fn; clearTimeout(undoT); undoT = setTimeout(() => { C.undo = null; el.remove(); }, 8000);
}
async function pubRemove(id) {
  const p = C.pubs.get(id); if (!p) return;
  const {id: _, ...data} = p;
  try { await userDoc().collection('cfPublications').doc(id).delete(); } catch { return M.toast('Не вдалося прибрати'); }
  C.pubs.delete(id); if (C.pub && C.pub.id === id) { C.pub = null; drawPub(); } pubsChanged();
  undoBar(`«${shortT(pubTitle(p))}» прибрано з календаря`, async () => { await userDoc().collection('cfPublications').doc(id).set(data); });
}
async function pubSave() {
  keepPub(); const P = C.pub, x = P.id ? C.pubs.get(P.id) : null;
  const date = P._date || '', time = P._time || '', videoId = P._video || '', accountId = P._acc || '', a = C.accs.get(accountId), v = C.videos.get(videoId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return M.toast('Обери дату');
  if (!videoId && !(P._title || '').trim()) return M.toast('Обери відео або впиши назву');
  const st = P._status || (x ? x.status : P.status) || 'SCHEDULED';
  const data = {videoId: videoId || null, videoTitle: v ? title(v) : (x && x.videoTitle) || '', accountId: accountId || null, platform: a ? a.platform : (x && !accountId ? x.platform : 'other') || 'other',
    date, time, status: st, title: (P._title || '').trim(), caption: P._caption || '', hashtags: (P._hashtags || '').trim(), notes: P._notes || ''};
  if (st === 'PUBLISHED' && (!x || x.status !== 'PUBLISHED')) data.publishedAt = now();
  if (st !== 'PUBLISHED' && x && x.status === 'PUBLISHED') data.publishedAt = null;
  const act = !x ? 'created' : x.status !== st ? ({PUBLISHED: 'published', CANCELLED: 'cancelled'}[st] || (x.status === 'CANCELLED' ? 'restored' : x.status === 'PUBLISHED' ? 'unpublished' : 'edited')) : (x.date !== date || (x.time || '') !== time) ? 'move' : 'edited';
  try { await pubWrite(P.id, data, act); if (accountId) saveSettings({lastAccountId: accountId}); C.pub = null; drawPub(); M.toast(x ? 'Збережено' : 'Заплановано'); pubsChanged(); }
  catch { M.toast('Не вдалося зберегти'); }
}

/* ---------- колекції, категорії, теги ---------- */
async function saveLabel(kind, id, data) {
  const coll = userDoc().collection(LBL[kind][0]);
  if (!id) { id = M.uid() + M.uid(); if (kind === 'col') data.sortOrder = Math.max(0, ...[...C.cols.values()].map(x => x.sortOrder || 0)) + 1; data.createdAt = now(); }
  await coll.doc(id).set({...data, updatedAt: now()}, {merge: true});
  return id;
}
async function deleteLabel(kind, id) {
  const [coll, field] = LBL[kind], ud = userDoc(), vids = [...C.videos.values()].filter(v => (v[field] || []).includes(id));
  for (let i = 0; i < vids.length; i += 400) { const b = M.FB.fs.batch(); vids.slice(i, i + 400).forEach(v => b.set(ud.collection('cfVideos').doc(v.id), {[field]: (v[field] || []).filter(x => x !== id), updatedAt: now()}, {merge: true})); await b.commit(); }
  if (kind === 'col') for (const ch of C.cols.values()) if (ch.parentCollectionId === id) await ud.collection(coll).doc(ch.id).set({parentCollectionId: null, updatedAt: now()}, {merge: true});
  await ud.collection(coll).doc(id).delete();
}
/* --- підбір емодзі за словом --- */
const EMO_DEF = ['📁','⭐','🎬','🎄','🎅','❄️','🌸','🌿','🍂','☀️','🌙','🐾','🐶','🐱','👧','👩','❤️','✨','🔥','🎨','📚','🏠','🌍','🎵'];
const emoBox = (forId, nameId) => `<div class="cf-emo"><input class="in cf-emoq" data-for="${forId}" data-name="${nameId}" placeholder="🔍 Знайти емодзі: ялинка, dog, кіт…" aria-label="Пошук емодзі"><div class="cf-emos" data-for="${forId}"></div></div>`;
let emoT = null;
async function emoFill(box) {
  if (!box) return;
  const q = box.querySelector('.cf-emoq'), list = box.querySelector('.cf-emos'), name = document.getElementById(q.dataset.name);
  const text = q.value.trim() || (name ? name.value : '');
  let found = [];
  try { found = text ? await M.emoFind(text, 24) : []; } catch {}
  const cur = (document.getElementById(q.dataset.for) || {}).value || '';
  const show = found.length ? found : EMO_DEF;
  list.innerHTML = `${!found.length && q.value.trim() ? '<small>Нічого не знайдено — ось популярні:</small>' : ''}${show.map(e => `<button type="button" class="${e === cur ? 'on' : ''}" data-cfa="emoSet" data-for="${esc(q.dataset.for)}" data-v="${esc(e)}" aria-label="Обрати ${esc(e)}">${e}</button>`).join('')}`;
}
const emoScan = () => document.querySelectorAll('.cf-emo').forEach(emoFill);
document.addEventListener('input', e => { const t = e.target; if (!t || !t.classList) return; if (t.classList.contains('cf-emoq') || ['cf-lm-n', 'cf-a-name'].includes(t.id)) { clearTimeout(emoT); emoT = setTimeout(() => { const box = t.closest('.cf-emo') || document.querySelector('.cf-modal .cf-emo'); emoFill(box); }, 150); } });
function drawLm() {
  let el = document.getElementById('cflm');
  if (!C.lm) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cflm'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  const L = C.lm, kind = L.kind, x = L.id ? (kind === 'col' ? C.cols : kind === 'cat' ? C.cats : C.tags).get(L.id) || {} : {};
  if (L.color === undefined) { L.color = x.color || COLC[(kind === 'col' ? C.cols.size : kind === 'cat' ? C.cats.size : C.tags.size) % COLC.length]; L.parent = x.parentCollectionId || ''; }
  const name = {col: 'Категорія', cat: 'Мітка', tag: 'Тег'}[kind], cnt = L.id ? [...C.videos.values()].filter(v => (v[LBL[kind][1]] || []).includes(L.id)).length : 0;
  const bad = L.id ? colDesc(L.id) : new Set();
  el.innerHTML = `<div class="cf-mbox cf-small"><div class="cf-mh"><b>${L.id ? 'Змінити: ' + name.toLowerCase() : 'Нова ' + name.toLowerCase()}</b><span class="sp"></span><button class="ic" data-cfa="lmClose" aria-label="Закрити">×</button></div><div class="cf-vbody cf-df">
  <label>Назва<input class="in" id="cf-lm-n" value="${esc(L._n ?? x.name ?? '')}" placeholder="${kind === 'col' ? 'Напр. Pie & Girl' : kind === 'cat' ? 'Напр. 3D Animation' : 'Напр. Christmas'}"></label>
  ${kind === 'col' ? `<label>Іконка<input class="in cf-emoi" id="cf-lm-i" value="${esc(L._i ?? x.icon ?? '')}" placeholder="🐾" maxlength="8"></label>${emoBox('cf-lm-i', 'cf-lm-n')}
  <label>Опис<textarea id="cf-lm-d" rows="2">${esc(L._d ?? x.description ?? '')}</textarea></label>
  <label>Вкладена в<select data-cfc="lmParent"><option value="">— верхній рівень —</option>${colTree().filter(([y]) => !bad.has(y.id)).map(([y, d]) => `<option value="${esc(y.id)}" ${L.parent === y.id ? 'selected' : ''}>${'  '.repeat(d)}${esc(y.icon || '')} ${esc(y.name)}</option>`).join('')}</select></label>` : ''}
  <div><span class="cf-lab">Колір</span><div class="cf-pal">${COLC.map(cc => `<button class="${L.color === cc ? 'on' : ''}" style="background:${cc}" data-cfa="lmColor" data-v="${cc}" aria-label="Колір ${cc}"></button>`).join('')}<input type="color" data-cfc="lmColor" value="${esc(L.color)}" aria-label="Свій колір"></div></div>
  ${kind === 'col' && L.id ? `<div class="row"><button class="btn gh sm" data-cfa="lmMove" data-n="-1">↑ Вище</button><button class="btn gh sm" data-cfa="lmMove" data-n="1">↓ Нижче</button></div>` : ''}
  <div class="row"><button class="btn" data-cfa="lmSave">Зберегти</button>${L.id ? `<span class="sp"></span>${L.del ? `<button class="btn acc sm" data-cfa="lmDel">Так, видалити${cnt ? ` (відео лишаться, ${cnt} ${pl(cnt, ['відео','відео','відео'])} просто вийдуть з неї)` : ''}</button>` : `<button class="btn gh sm" data-cfa="lmDel">Видалити</button>`}` : ''}</div></div></div>`;
  emoScan();
}
/* --- «Колекції» = папки Google Drive, звідки відео --- */
function foldView() {
  const vids = [...C.videos.values()].filter(v => !v.archived), groups = new Map();
  for (const v of vids) { const k = v.driveFolderName || 'Без папки'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(v); }
  const list = [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'uk'));
  if (!list.length) return `<div class="card cf-empty"><div class="cf-ill">📂</div><h3>Ще немає колекцій</h3><p>Колекції — це папки Google Drive, з яких беруться відео. Додай папку в Налаштуваннях і синхронізуй.</p></div>`;
  return `<div class="cf-folds">${list.map(([name, a]) => { const s4 = a.slice().sort((x, y) => String(y.driveCreatedAt || '').localeCompare(String(x.driveCreatedAt || ''))).slice(0, 4);
    return `<button class="card cf-fold" data-cfa="foldOpen" data-k="${esc(name)}"><div class="cf-fm">${s4.map(v => `<span class="cf-th">${thumbHtml(v)}</span>`).join('')}${'<span class="cf-th"></span>'.repeat(4 - s4.length)}</div><b>📁 ${esc(name)}</b><small>${a.length} ${pl(a.length, ['відео','відео','відео'])}</small></button>`; }).join('')}</div>
  <p class="hint">Колекції — це папки на Google Drive. Щоб розкласти відео по своїх темах, використовуй <b>Категорії</b>: ⋯ під відео → «Категорії».</p>`;
}
function colView() {
  const sel = C.colSel, isSmart = smartList().some(s => s[0] === sel), sm = smartList().find(s => s[0] === sel), col = !isSmart && C.cols.get(sel);
  const vids = [...C.videos.values()];
  const list = isSmart ? vids.filter(sm[3]) : col ? (ids => vids.filter(v => !v.archived && (v.collectionIds || []).some(x => ids.has(x))))(colDesc(col.id)) : [];
  if (!isSmart && !col) C.colSel = 'all';
  list.sort((a, b) => String(b.driveCreatedAt || b.importedAt).localeCompare(String(a.driveCreatedAt || a.importedAt)));
  const cnt = id => (ids => vids.filter(v => !v.archived && (v.collectionIds || []).some(x => ids.has(x))).length)(colDesc(id));
  const chips = (kind, map) => `<div class="cf-chips">${[...map.values()].sort((a, b) => String(a.name).localeCompare(b.name, 'uk')).map(x => { const n = vids.filter(v => (v[LBL[kind][1]] || []).includes(x.id)).length; return `<span class="cf-lc" style="--lc:${esc(x.color || '#999')}"><button data-cfa="lblF" data-k="${kind}" data-id="${esc(x.id)}" title="Показати у відеотеці"><i></i>${kind === 'tag' ? '#' : ''}${esc(x.name)} <small>${n}</small></button><button class="ic" data-cfa="lm" data-k="${kind}" data-id="${esc(x.id)}" aria-label="Змінити «${esc(x.name)}»">✎</button></span>`; }).join('') || '<span class="hint" style="margin:0">Ще порожньо</span>'}<button class="cf-chip" data-cfa="lm" data-k="${kind}">＋ ${kind === 'cat' ? 'категорія' : 'тег'}</button></div>`;
  return `<div class="cf-colw ${C.settings.colSide === false ? 'nos' : ''}"><aside class="card cf-side">
  <div class="cf-sh"><b>Автоматичні</b></div>${smartList().map(([k, n, ic, f]) => `<button class="cf-si ${sel === k ? 'on' : ''}" data-cfa="colSel" data-k="${k}"><span class="cf-sic">${ic}</span><span class="cf-snm">${n}</span><em>${vids.filter(f).length}</em></button>`).join('')}
  <div class="cf-sh"><b>Мої категорії</b><button class="ic" data-cfa="lm" data-k="col" aria-label="Нова категорія" title="Нова категорія">＋</button></div>
  ${colTree().map(([x, d]) => `<div class="cf-si cf-drop ${sel === x.id ? 'on' : ''}" data-drop="${esc(x.id)}" style="--lc:${esc(x.color || '#999')};padding-left:${10 + d * 16}px"><button data-cfa="colSel" data-k="${esc(x.id)}"><i></i><span class="cf-sic">${esc(x.icon || '')}</span><span class="cf-snm">${esc(x.name)}</span></button><em>${cnt(x.id)}</em><button class="ic cf-ed" data-cfa="lm" data-k="col" data-id="${esc(x.id)}" aria-label="Змінити категорію">✎</button></div>`).join('') || '<p class="hint">Створи першу категорію кнопкою ＋. Потім додавай відео через ⋯ → «Категорії».</p>'}
  </aside>
  <section class="card cf-cmain"><div class="cf-ch">${isSmart ? `<span class="cf-cic">${sm[2]}</span><div><h3>${sm[1]}</h3><small>Збирається автоматично${sel === 'attention' ? ': недоступні файли й «сирі» відео, додані понад 30 днів тому' : sel === 'recent' ? ` за останні ${+(C.settings.recentDays || 14)} днів` : ''}</small></div>`
    : `<span class="cf-cic" style="background:${esc(col.color || '#999')}">${esc(col.icon || '📁')}</span><div><h3>${esc(col.name)}</h3>${col.description ? `<small>${esc(col.description)}</small>` : ''}</div><span class="sp"></span><button class="btn gh sm" data-cfa="lm" data-k="col" data-id="${esc(col.id)}">✎ Змінити</button><button class="btn gh sm" data-cfa="colLib" data-id="${esc(col.id)}">У відеотеці</button>`}</div>
  ${list.length ? `<div class="cf-grid">${list.slice(0, C.lim).map(card).join('')}</div>${list.length > C.lim ? `<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gh" data-cfa="more">Показати ще</button></div>` : ''}` : `<p class="empty">${col ? 'Тут поки порожньо. Додай відео через ⋯ → «Категорії» під відео, перетягни сюди або скористайся Відеотека → «Вибрати».' : 'Немає відео'}</p>`}</section></div>
  <div class="g2" style="margin-top:18px"><div class="card"><div class="ch"><span class="eb"><i>(02)</i> Мітки</span><span class="sp"></span><small>додаткові позначки</small></div>${chips('cat', C.cats)}</div>
  <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Теги</span><span class="sp"></span><small>гнучкі ознаки: Christmas, Funny…</small></div>${chips('tag', C.tags)}</div></div>`;
}
/* ---------- перегляд і деталі (власне вікно модуля) ---------- */
function drawModal() {
  let el = document.getElementById('cfmodal');
  const m = C.modal, v = m && C.videos.get(m.id);
  if (!m || !v) { if (el) el.remove(); freeBlob(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cfmodal'; el.className = 'cf-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.setAttribute('aria-label', title(v));
  const vert = v.height && v.width ? v.height >= v.width : true;
  const nav = `<div class="cf-vtabs"><button class="${m.type === 'play' ? 'on' : ''}" data-cfa="open" data-id="${esc(v.id)}">Перегляд</button><button class="${m.type === 'det' ? 'on' : ''}" data-cfa="details" data-id="${esc(v.id)}">Деталі</button></div>`;
  let body;
  if (m.type === 'play') {
    const b = C.blob && C.blob.id === v.id ? C.blob : null;
    const useStream = !m.drive && swUsable() && tokenValid();
    // без доступу до Drive нічого не вантажимо самі: мініатюра + кнопки (на телефоні — відкрити в Google Drive)
    if (isPhone() && !b && !m.drive && !useStream) {
      if (tokenValid()) setTimeout(() => { if (C.modal === m && !C.blob) playHere(v.id); });
      else if (!homeApp()) loadGis();
      body = `<div class="cf-stw"><div class="cf-stage ${vert ? 'v' : 'h'} cf-poster"><div class="cf-th">${thumbHtml(v)}</div>
      <button class="cf-bigplay" data-cfa="playPh" data-id="${esc(v.id)}" aria-label="Програти">${tokenValid() ? '<span class="cf-spin"></span>' : '▶'}</button></div></div>
      <details class="cf-more"><summary aria-label="Інші способи перегляду"><span>⋯</span> інші плеєри</summary><div class="cf-pact"><button class="btn gh sm" data-cfa="playDrive" data-id="${esc(v.id)}">Плеєр Google</button><a class="btn gh sm" href="${driveUrl(v.id)}" target="_blank" rel="noopener">↗ Відкрити в Google Drive</a></div></details>
      <p class="hint" style="margin:6px 0 0;text-align:center;font-size:12.5px">${tokenValid() ? 'Завантажую відео з твого Google Drive…' : homeApp() ? 'Перший раз відкриється сторінка Google — обери акаунт і дозволь доступ. Далі відео гратиме одразу (доступ діє годину).' : 'Перший раз Google попросить дозволу в маленькому вікні. Далі відео гратиме одразу (доступ діє годину).'}</p>`;
    } else if (isPhone() && !b && m.drive) {
      body = `<div class="cf-pframe"><iframe src="https://drive.google.com/file/d/${encodeURIComponent(v.id)}/preview" allow="autoplay; fullscreen" allowfullscreen title="${esc(title(v))}"></iframe></div>
      <div class="cf-pact"><button class="btn sm" data-cfa="playPh" data-id="${esc(v.id)}">▶ Плеєр кабінету</button><a class="btn gh sm" href="${driveUrl(v.id)}" target="_blank" rel="noopener">↗ Google Drive</a></div>
      <p class="hint" style="margin:4px 0 0;text-align:center">Плеєр Google працює лише тоді, коли браузер дозволяє йому файли cookie. Якщо бачиш помилку — натисни «Плеєр кабінету».</p>`;
    } else if (false) {
      body = `<div class="cf-stage ${vert ? 'v' : 'h'} cf-poster"><div class="cf-th">${thumbHtml(v)}</div>
      <a class="cf-bigplay" href="${driveUrl(v.id)}" target="_blank" rel="noopener" aria-label="Відкрити відео в Google Drive">▶</a></div>
      <div class="cf-pact"><a class="btn sm" href="${driveUrl(v.id)}" target="_blank" rel="noopener">▶ Відкрити в Google Drive</a>
      ${!isPhone() && C.settings.clientId && swUsable() ? `<button class="btn gh sm" data-cfa="playKab" data-id="${esc(v.id)}">Програти в кабінеті</button>` : ''}
      <button class="btn gh sm" data-cfa="playDrive" data-id="${esc(v.id)}">Плеєр Google Drive тут</button></div>
      <p class="hint" style="margin:4px 0 0">${isPhone() ? 'Відео відкриється в застосунку Google Drive або в браузері, де ти увійшла в Google.' : '«Програти в кабінеті» один раз попросить доступ до Drive на годину.'}</p>`;
    } else {
    const player = useStream && !(b && b.url) ? `<video data-src="${streamUrl(v)}" controls autoplay playsinline class="cf-vid"></video>` : b && b.url ? `<video src="${b.url}" controls autoplay playsinline class="cf-vid"></video>`
      : b && b.loading ? `<div class="cf-vload"><span class="cf-spin"></span><b>Завантажую відео…</b><span>${b.pct ? b.pct + '%' : ''}</span></div>`
      : `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(v.id)}/preview" allow="autoplay; fullscreen" allowfullscreen title="${esc(title(v))}" class="cf-ifr"></iframe>`;
    body = `<div class="cf-stw"><div class="cf-stage ${vert ? 'v' : 'h'}">${player}</div></div>
    <details class="cf-more"><summary aria-label="Інші способи перегляду"><span>⋯</span> інші плеєри</summary><div class="cf-pact">${useStream ? `<button class="btn gh sm" data-cfa="playDrive" data-id="${esc(v.id)}">Плеєр Google Drive</button>` : m.drive && swUsable() && tokenValid() ? `<button class="btn gh sm" data-cfa="open" data-id="${esc(v.id)}">Плеєр кабінету</button>` : b && b.url ? '' : tokenValid() && (v.sizeBytes || 0) < 300 * 1048576 ? `<button class="btn gh sm" data-cfa="playHere" data-id="${esc(v.id)}">Не відтворюється? Відтворити через кабінет</button>` : ''}
    ${!tokenValid() && C.settings.clientId && swUsable() ? `<button class="btn gh sm" data-cfa="playKab" data-id="${esc(v.id)}" title="Один раз попросить доступ до Drive на годину">Плеєр кабінету</button>` : ''}
    <a class="btn gh sm" href="${driveUrl(v.id)}" target="_blank" rel="noopener">↗ Відкрити в Google Drive</a></div></details>
    ${b && b.err ? `<p class="cf-err">${esc(b.err)}</p>` : ''}
    ${!useStream && !(b && b.url) && !(b && b.loading) ? `<p class="hint" style="margin:6px 0 0;text-align:center;font-size:12.5px">Плеєр Drive працює, коли в браузері виконано вхід у Google. Якщо видно лише сіре вікно — відкрий у Google Drive.</p>` : ''}`;
    }
  } else {
    body = `<div class="cf-det"><div class="cf-th ${vert ? '' : 'wide'}">${thumbHtml(v)}</div><div class="cf-df">
    <label>Назва в кабінеті<input class="in" id="cf-d-t" value="${esc(v.customTitle || '')}" placeholder="${esc(title({originalFileName: v.originalFileName}))}"></label>
    <label>Статус підготовки<select id="cf-d-p">${Object.entries(PREP).map(([k, n]) => `<option value="${k}" ${(v.preparationStatus || 'RAW') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="cf-chk"><input type="checkbox" id="cf-d-f" ${v.favorite ? 'checked' : ''}> ★ в обраному</label>
    ${[['col', 'Категорії', colTree()], ...(C.cats.size ? [['cat', 'Мітки', [...C.cats.values()].map(x => [x, 0])]] : []), ['tag', 'Теги', [...C.tags.values()].map(x => [x, 0])]].map(([k, n, items]) => `<div><span class="cf-lab">${n}</span><div class="cf-chips">${items.map(([x]) => { const on = (v[LBL[k][1]] || []).includes(x.id); return `<button class="cf-chip lc ${on ? 'on' : ''}" style="--lc:${esc(x.color || '#999')}" data-cfa="vLbl" data-k="${k}" data-id="${esc(x.id)}" data-v="${esc(v.id)}" aria-pressed="${on}"><i></i>${k === 'tag' ? '#' : ''}${esc(x.icon || '')}${esc(x.name)}</button>`; }).join('')}<input class="in cf-qadd" placeholder="＋ ${k === 'col' ? 'нова категорія' : k === 'cat' ? 'нова мітка' : 'новий тег'}" data-cfe="qadd" data-k="${k}" data-v="${esc(v.id)}"></div></div>`).join('')}
    <label>Нотатки<textarea id="cf-d-n" rows="4" placeholder="Ідеї для підпису, де використати, що доробити…">${esc(v.notes || '')}</textarea></label>
    <div class="row"><button class="btn" data-cfa="detSave" data-id="${esc(v.id)}">Зберегти</button><button class="btn gh" data-cfa="arch" data-id="${esc(v.id)}">${v.archived ? 'Повернути з архіву' : 'В архів'}</button></div>
    <dl class="cf-dl"><dt>Файл</dt><dd>${esc(v.originalFileName || '')}</dd><dt>Папка</dt><dd>${esc(v.driveFolderName || '')}</dd>
    <dt>Тривалість</dt><dd>${fmtDur(v.durationMs) || '—'}</dd><dt>Розмір</dt><dd>${fmtSize(v.sizeBytes) || '—'}${v.width ? ` · ${v.width}×${v.height}` : ''}</dd>
    <dt>Створено в Drive</dt><dd>${fmtWhen(v.driveCreatedAt)}</dd><dt>Додано в кабінет</dt><dd>${fmtWhen(v.importedAt)}</dd>
    <dt>Доступність</dt><dd>${AV[v.availabilityStatus] || '—'}</dd></dl>
    <a href="${driveUrl(v.id)}" target="_blank" rel="noopener" class="cf-link">↗ Відкрити в Google Drive</a></div></div>`;
  }
  el.classList.toggle('cf-phone', isPhone() && m.type === 'play');
  el.innerHTML = `<div class="cf-mbox cf-vbox${m.type === 'play' ? ' cf-plm' : ''}"><div class="cf-mh"><b>${esc(isPhone() ? shortT(title(v)) : title(v))}</b><span class="sp"></span><button class="ic" data-cfa="modalClose" aria-label="Закрити">×</button></div>${nav}<div class="cf-vbody">${body}</div></div>`;
  const sv = el.querySelector('video[data-src]'); if (sv) { const vid = v.id; if (thumbUrl[vid] && thumbUrl[vid] !== 'none') sv.poster = thumbUrl[vid]; swToken().then(() => { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (c && v.sizeBytes) c.postMessage({cfPrefetch: {id: vid, size: +v.sizeBytes}}); }); sv.addEventListener('error', () => { if (sv.isConnected && C.modal && C.modal.id === vid && !C.blob) playHere(vid); }, {once: true}); swToken().then(() => { if (sv.isConnected) { sv.src = sv.dataset.src; sv.play().catch(() => {}); } }); }
}
const BCACHE = new Map();
function freeBlob() { const b = C.blob; C.blob = null; if (!b) return; if (b.url) { BCACHE.set(b.id, b); while (BCACHE.size > 2) { const [k, o] = BCACHE.entries().next().value; URL.revokeObjectURL(o.url); BCACHE.delete(k); } } else if (b.ctrl) b.ctrl.abort(); }
async function playHere(id) {
  freeBlob();
  if (BCACHE.has(id)) { C.blob = BCACHE.get(id); BCACHE.delete(id); drawModal(); return; }
  const ctrl = new AbortController(), b = C.blob = {id, loading: true, pct: 0, ctrl};
  drawModal();
  try {
    if (!tokenValid()) throw Object.assign(new Error('AUTH'), {code: 401});
    const r = await fetch(API + 'files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true', {headers: {Authorization: 'Bearer ' + C.token}, signal: ctrl.signal});
    if (!r.ok) throw Object.assign(new Error('HTTP'), {code: r.status});
    const total = +r.headers.get('content-length') || 0, reader = r.body.getReader(), parts = [];
    let got = 0;
    for (;;) { const {done, value} = await reader.read(); if (done) break; parts.push(value); got += value.length; if (total) { const p = Math.round(got / total * 100); if (p !== b.pct) { b.pct = p; if (C.blob === b) { const s = document.querySelector('#cfmodal .cf-vload span:last-child'); if (s) s.textContent = p + '%'; } } } }
    if (C.blob !== b) return;
    b.url = URL.createObjectURL(new Blob(parts, {type: (C.videos.get(id) || {}).mimeType || 'video/mp4'})); b.loading = false;
  } catch (e) {
    if (e.name === 'AbortError') return;
    b.loading = false; b.err = e.code === 401 ? 'Доступ до Drive завершився — підключи знову в Налаштуваннях' : e.code === 403 || e.code === 404 ? 'Немає доступу до цього файлу' : 'Не вдалося завантажити відео';
  }
  drawModal();
}
const keepLm = () => { const g = id => document.getElementById(id); if (!C.lm) return; ['n','i','d'].forEach(k => { const el = g('cf-lm-' + k); if (el) C.lm['_' + k] = el.value; }); };
const userFields = (id, patch) => userDoc().collection('cfVideos').doc(id).set({...patch, updatedAt: now()}, {merge: true}).catch(() => M.toast('Не вдалося зберегти — перевір інтернет'));

function setView() {
  const s = C.settings, conn = tokenValid(), folders = [...C.folders.values()].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const total = [...C.videos.values()].filter(v => v.availabilityStatus === 'AVAILABLE').length;
  return `<div class="card cf-drive"><div class="ch"><span class="eb"><i>(01)</i> Google Drive</span><span class="sp"></span><span class="cf-pill ${conn ? 'ok' : s.driveConnected ? 'wait' : ''}">${conn ? 'доступ активний' : s.driveConnected ? 'підключено · доступ запитується під час синхронізації' : 'не підключено'}</span></div>
  <div class="cf-dhead"><div class="cf-dlogo">${driveLogo()}</div><div><b>${conn && C.driveUser ? esc(C.driveUser.emailAddress) : s.driveEmail ? esc(s.driveEmail) : 'Сховище твоїх відео'}</b>
  <p class="hint" style="margin:2px 0 0">Кабінет лише читає відео з папок, які ти підключиш. Нічого не видаляє, не перейменовує й не переміщує на Drive. Доступ діє, поки відкрита сторінка, і зберігається тільки в памʼяті браузера.</p></div></div>
  ${!s.clientId ? clientIdForm() : ''}
  ${C.authErr ? `<p class="cf-err">${esc(C.authErr)}</p>` : ''}
  <div class="row" style="margin-top:12px;flex-wrap:wrap">${s.clientId ? (s.driveConnected ? `${!isPhone() ? `<button class="btn" data-cfa="sync" ${C.sync.running ? 'disabled' : ''}>↻ Синхронізувати зараз</button><button class="btn gh" data-cfa="addFolder">＋ Додати папку</button>` : '<p class="hint" style="margin:0">Синхронізація й додавання папок — з комп\'ютера.</p>'}<button class="btn gh" data-cfa="disconnect">Відключити</button>` : `<button class="btn" data-cfa="connect">Підключити Google Drive</button>`) : ''}</div>
  <div class="cf-meta"><span>Відео знайдено: <b>${total}</b></span><span>Остання синхронізація: <b>${fmtWhen(s.lastSyncAt)}</b>${s.lastSyncAt && s.lastSyncComplete === false ? ' (неповна)' : ''}</span></div></div>
  <div class="card"><div class="ch"><span class="eb"><i>(02)</i> Підключені папки</span><span class="sp"></span>${conn ? '<button class="btn gh sm" data-cfa="addFolder">＋ Папка</button>' : ''}</div>
  ${folders.length ? `<ul class="list cf-fl">${folders.map(folderRow).join('')}</ul>` : '<p class="empty">Ще немає папок. Підключи Drive і натисни «Додати папку».</p>'}
  <p class="hint">Вимкнення папки прибирає її лише з кабінету — на Google Drive вона лишається. Відео з неї не видаляються з відеотеки, а позначаються як «поза підключеними папками».</p></div>
  <div class="card"><div class="ch"><span class="eb"><i>(03)</i> Як оновлюється відеотека</span></div>
  <p class="hint" style="margin-top:0">Нові відео зʼявляються лише тоді, коли ти натискаєш <b>«Синхронізувати»</b> на комп'ютері. Тоді кабінет один раз просить доступ до Drive, забирає список відео й робить маленькі мініатюри. Після цього відеотеку, мініатюри й календар видно з будь-якого пристрою без доступу до Drive. Відео відкриваються в Google Drive, а на комп'ютері — ще й у плеєрі кабінету.</p>
  <div class="row" style="flex-wrap:wrap"><label class="cf-chk"><input type="checkbox" data-cfc="hover" ${s.hoverPreview !== false ? 'checked' : ''}> показувати відео при наведенні (лише коли є доступ після синхронізації)</label>
  <label class="cf-chk"><input type="checkbox" data-cfc="prevAuto" ${s.prevAuto === true ? 'checked' : ''}> готувати прев'ю заздалегідь <b>(експериментально, поки не працює)</b></label></div>
  <p class="hint">⚠️ Готові прев\'ю поки не працюють як слід: на реальних відео підготувалось лише перше, тому їх вимкнено. Буде перероблено. Прев'ю — це перші 3 секунди кожного відео у зменшеному вигляді. Кабінет готує їх по одному, коли відкрита відеотека, і зберігає лише в цьому браузері. Один раз на кожне відео завантажується його початок (зазвичай 10–30 МБ), далі наведення працює миттєво й без інтернет-трафіку. На Drive нічого не змінюється.</p></div>
  <div class="card"><div class="ch"><span class="eb"><i>(04)</i> Відеотека: кнопки й сортування</span></div>
  <p class="hint" style="margin-top:0">Які фільтри винести окремими кнопками поруч із «Фільтри». Усі інші лишаються всередині «Фільтри».</p>
  <div class="cf-chips">${Object.entries(QF).map(([k, [ic, n]]) => `<button class="cf-chip ${libQuick().includes(k) ? 'on' : ''}" data-cfa="libQ" data-k="${k}" aria-pressed="${libQuick().includes(k)}">${ic} ${n}</button>`).join('')}</div>
  <p class="hint">Які варіанти сортування показувати. Якщо лишити два — буде перемикач, якщо один — кнопки сортування не буде взагалі.</p>
  <div class="cf-chips">${SORTS.map(([k, n]) => `<button class="cf-chip ${libSorts().some(x => x[0] === k) ? 'on' : ''}" data-cfa="libS" data-k="${k}">${n}</button>`).join('')}</div></div>
  ${stCard()}
  ${accCard()}
  <details class="cf-adv"><summary>Діагностика</summary><pre class="cf-log">${esc(window.CF ? CF.dlogText() : '')}</pre><button class="btn gh sm" data-cfa="dlogClear">Очистити</button></details>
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


async function quickAdd(inp) {
  const n = inp.value.trim(), k = inp.dataset.k, v = C.videos.get(inp.dataset.v); if (!n || !v) return;
  const map = k === 'col' ? C.cols : k === 'cat' ? C.cats : C.tags, ex = [...map.values()].find(x => String(x.name).toLowerCase() === n.toLowerCase());
  const id = ex ? ex.id : await saveLabel(k, null, {name: n, color: COLC[map.size % COLC.length], ...(k === 'col' ? {icon: '', description: '', parentCollectionId: null} : {})});
  const f = LBL[k][1], a = new Set(v[f] || []); a.add(id); if (k === 'col') useCat(id); v[f] = [...a]; await userFields(v.id, {[f]: [...a]});
  if (C.menu && !C.modal) { inp.value = ''; M.render(); return; }
  setTimeout(() => { drawModal(); const q = document.querySelector(`#cfmodal [data-cfe=qadd][data-k=${k}]`); if (q) q.focus(); }, 80);
}
// Перетягування відео на колекцію (комп'ютер). На телефоні — «Вибрати» → «В колекцію».
document.addEventListener('dragstart', e => { const card = e.target.closest && e.target.closest('[data-vid]'); if (!card || !M.isBlogCF()) return; e.dataTransfer.setData('text/cf-video', card.dataset.vid); e.dataTransfer.effectAllowed = 'copy'; document.body.classList.add('cf-dragging'); });
document.addEventListener('dragend', () => { document.body.classList.remove('cf-dragging'); document.querySelectorAll('.cf-drop.over').forEach(x => x.classList.remove('over')); });
document.addEventListener('dragover', e => { const t = e.target.closest && e.target.closest('[data-drop]'); if (!t || ![...e.dataTransfer.types].includes('text/cf-video')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; t.classList.add('over'); });
document.addEventListener('dragleave', e => { const t = e.target.closest && e.target.closest('[data-drop]'); if (t && !t.contains(e.relatedTarget)) t.classList.remove('over'); });
document.addEventListener('drop', e => { const t = e.target.closest && e.target.closest('[data-drop]'); if (!t) return; const id = e.dataTransfer.getData('text/cf-video'); if (!id) return; e.preventDefault(); t.classList.remove('over');
  const v = C.videos.get(id), col = C.cols.get(t.dataset.drop); if (!v || !col) return; useCat(col.id); const ids = C.sel && C.sel.has(id) ? [...C.sel] : [id];
  const b = M.FB.fs.batch(); ids.forEach(x => { const vv = C.videos.get(x); if (vv && !(vv.collectionIds || []).includes(col.id)) b.set(userDoc().collection('cfVideos').doc(x), {collectionIds: [...(vv.collectionIds || []), col.id], updatedAt: now()}, {merge: true}); });
  b.commit().then(() => M.toast(`Додано в «${col.name}»: ${ids.length} ${pl(ids.length, ['відео','відео','відео'])}`)).catch(() => M.toast('Не вдалося додати')); });

/* ---------- події (власні атрибути, щоб не змішуватися з рештою кабінету) ---------- */
const ACT = {
  dlogClear: () => { try { localStorage.removeItem(DLOG); } catch {} M.render(); },
  tab: b => { dlog('вкладка ' + b.dataset.k); C.tab = b.dataset.k; try { localStorage.setItem('kab:cf:tab', C.tab); } catch {} M.render(); },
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
  selMode: () => { C.sel = C.sel ? null : new Set(); M.render(); },
  selT: b => { const id = b.dataset.id; C.sel.has(id) ? C.sel.delete(id) : C.sel.add(id); M.render(); },
  selAll: () => { filtered().forEach(v => C.sel.add(v.id)); M.render(); },
  selNone: () => { C.sel = new Set(); M.render(); },
  bm: b => { C.bm = {k: b.dataset.k, v: null}; drawBm(); },
  bmPick: b => { C.bm.v = b.dataset.v; drawBm(); },
  bmClose: () => { C.bm = null; drawBm(); },
  bmApply: () => bmApply(),
  bmNew: async b => { const kk = b.dataset.kk, inp = document.getElementById('cf-bm-new'), n = inp.value.trim(); if (!n) return; const id = await saveLabel(kk, null, {name: n, color: COLC[(kk === 'col' ? C.cols.size : kk === 'cat' ? C.cats.size : C.tags.size) % COLC.length], ...(kk === 'col' ? {icon: '', description: '', parentCollectionId: null} : {})}); C.bm.v = id; setTimeout(drawBm, 60); },
  emoSet: b => { const i = document.getElementById(b.dataset.for); if (i) { i.value = b.dataset.v; i.dispatchEvent(new Event('input', {bubbles: true})); } b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); },
  tbStop: () => { if (C.tb) C.tb.running = false; },
  tbX: () => { C.tb = null; M.render(); },
  tbGo: () => { const go = () => thumbsBuild().catch(() => {}); if (tokenValid()) go(); else requestToken('').then(go).catch(() => M.toast('Доступ не надано')); },
  pubNew: () => openPubNew(todayK(), ''),
  pubNewV: b => openPubNew(todayK(), '', b.dataset.id),
  pubClose: () => { C.pub = null; drawPub(); },
  pubSt: b => { keepPub(); C.pub._status = b.dataset.v; drawPub(); },
  pubSave: () => pubSave(),
  pubTpl: () => { keepPub(); const P = C.pub, a = C.accs.get(P._acc), v = C.videos.get(P._video); if (!a) return; P._caption = capFill(a.captionTemplate, (P._title || '').trim() || (v ? title(v) : ''), P._hashtags || a.defaultHashtags); drawPub(); },
  pubDel: () => pubRemove(C.pub.id),
  pubX: b => pubRemove(b.dataset.id),
  undo: async () => { const f = C.undo; C.undo = null; document.getElementById('cfundo')?.remove(); if (f) { try { await f(); M.toast('Повернуто'); } catch { M.toast('Не вдалося повернути'); } } },
  undoX: () => { C.undo = null; document.getElementById('cfundo')?.remove(); },
  calSel: b => { C.calSel = b.dataset.k; C.calLim = 150; M.render(); },
  calPanel: b => { const k = b.dataset.k; C.settings[k] = C.settings[k] === false; saveSettings({[k]: C.settings[k]}); M.render(); },
  calMode: b => calSet(b.dataset.k),
  mMon: b => { const [y, m] = C.mcal.m.split('-').map(Number), d = new Date(y, m - 1 + +b.dataset.k, 1); C.mcal.m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; M.render(); },
  mDay: b => { const d = b.dataset.d; if (C.pickV) { const id = C.pickV; C.pickV = null; C.mcal.d = d; pubFromVideo(id, d, ''); M.render(); return; } C.mcal.d = d; M.render(); },
  mNew: () => openPubNew(C.mcal.d, ''),
  pubOpen: b => openPub(b.dataset.id),
  pickV: b => { C.pickV = C.pickV === b.dataset.id ? null : b.dataset.id; M.render(); if (C.pickV) scrollTo({top: 0, behavior: 'smooth'}); },
  pickX: () => { C.pickV = null; M.render(); },
  calFull: () => { C.calFull = !C.calFull; try { localStorage.setItem('kab:cf:calfull', C.calFull ? '1' : ''); } catch {} document.body.classList.toggle('cf-noscroll', C.calFull); M.render(); },
  calMore: () => { C.calLim += 150; M.render(); },
  acc: b => { C.acc = {kind: 'acc', id: b.dataset.id || null}; drawAcc(); setTimeout(() => document.getElementById('cf-a-name')?.focus(), 30); },
  plat: b => { C.acc = {kind: 'plat', id: b.dataset.id || null}; drawAcc(); setTimeout(() => document.getElementById('cf-a-name')?.focus(), 30); },
  accClose: () => { C.acc = null; drawAcc(); },
  accPlat: b => { keepAcc(); C.acc.platform = b.dataset.v; drawAcc(); },
  accColor: b => { keepAcc(); C.acc.color = b.dataset.v; drawAcc(); },
  accSave: async () => { keepAcc(); const A = C.acc, name = (A._name || '').trim(), handle = (A._handle || '').trim(), url = (A._url || '').trim();
    if (!name && !handle) return M.toast('Вкажи назву або нік');
    if (url && !/^https?:\/\//i.test(url)) return M.toast('Посилання має починатися з https://');
    const data = {platform: A.platform, name, handle, url, defaultTime: A._defaultTime || '', icon: (A._icon || '').trim(), color: A.color || '', defaultHashtags: (A._defaultHashtags || '').trim(), captionTemplate: A._captionTemplate || '', active: A.active !== false};
    if (!A.id) data.sortOrder = Math.max(0, ...accList().map(a => a.sortOrder || 0)) + 1;
    try { await saveDoc('cfAccounts', A.id, data); C.acc = null; drawAcc(); M.toast('Акаунт збережено'); M.render(); } catch { M.toast('Не вдалося зберегти'); } },
  accDel: async () => { const A = C.acc; if (!A.del) { keepAcc(); A.del = true; return drawAcc(); } try { await userDoc().collection('cfAccounts').doc(A.id).delete(); C.acc = null; drawAcc(); M.toast('Акаунт видалено'); M.render(); } catch { M.toast('Не вдалося видалити'); } },
  platSave: async () => { keepAcc(); const A = C.acc, name = (A._name || '').trim(); if (!name) return M.toast('Потрібна назва');
    if (platList().some(p => p.id !== A.id && p.name.toLowerCase() === name.toLowerCase())) return M.toast('Така платформа вже є');
    try { await saveDoc('cfPlatforms', A.id, {name, icon: (A._icon || '').trim() || '🌐', color: A.color}); C.acc = null; drawAcc(); M.toast('Платформу збережено'); M.render(); } catch { M.toast('Не вдалося зберегти'); } },
  platDel: async () => { const A = C.acc; if (accList().some(a => a.platform === A.id)) return; if (!A.del) { keepAcc(); A.del = true; return drawAcc(); } try { await userDoc().collection('cfPlatforms').doc(A.id).delete(); C.acc = null; drawAcc(); M.render(); } catch { M.toast('Не вдалося видалити'); } },
  lm: b => { C.lm = {kind: b.dataset.k, id: b.dataset.id || null}; drawLm(); setTimeout(() => document.getElementById('cf-lm-n')?.focus(), 30); },
  lmClose: () => { C.lm = null; drawLm(); },
  lmColor: b => { C.lm.color = b.dataset.v; keepLm(); drawLm(); },
  lmSave: async () => { const L = C.lm, g = id => document.getElementById(id), name = g('cf-lm-n').value.trim(); if (!name) return M.toast('Потрібна назва');
    const data = {name, color: L.color}; if (L.kind === 'col') Object.assign(data, {icon: g('cf-lm-i').value.trim(), description: g('cf-lm-d').value.trim(), parentCollectionId: L.parent || null});
    try { const id = await saveLabel(L.kind, L.id, data); if (L.kind === 'col' && !L.id) C.colSel = id; C.lm = null; drawLm(); M.toast('Збережено'); M.render(); } catch { M.toast('Не вдалося зберегти'); } },
  lmDel: async () => { const L = C.lm; if (!L.del) { keepLm(); L.del = true; return drawLm(); } try { await deleteLabel(L.kind, L.id); if (C.colSel === L.id) C.colSel = 'all'; C.lm = null; drawLm(); M.toast('Видалено. Відео й файли на Drive залишились'); M.render(); } catch { M.toast('Не вдалося видалити'); } },
  lmMove: async b => { const L = C.lm, x = C.cols.get(L.id); if (!x) return; const sibs = colTree().map(([y]) => y).filter(y => (y.parentCollectionId || null) === (x.parentCollectionId || null)), i = sibs.indexOf(x), j = i + (+b.dataset.n);
    if (j < 0 || j >= sibs.length) return; const y = sibs[j], ud = userDoc().collection('cfCollections'); const a = x.sortOrder || i, bb = y.sortOrder || j;
    await ud.doc(x.id).set({sortOrder: bb === a ? bb + (+b.dataset.n) : bb}, {merge: true}); await ud.doc(y.id).set({sortOrder: a}, {merge: true}); M.render(); },
  colSel: b => { C.colSel = b.dataset.k; C.lim = 120; M.render(); },
  colLib: b => { C.f.col = [b.dataset.id]; C.fOpen = true; C.tab = 'lib'; M.render(); },
  lblF: b => { C.f[b.dataset.k] = b.dataset.k === 'cat' ? b.dataset.id : [b.dataset.id]; C.fOpen = true; C.tab = 'lib'; C.lim = 120; M.render(); },
  vLbl: b => { const v = C.videos.get(b.dataset.v), f = LBL[b.dataset.k][1]; if (!v) return; const a = new Set(v[f] || []); a.has(b.dataset.id) ? a.delete(b.dataset.id) : (a.add(b.dataset.id), useCat(b.dataset.id)); v[f] = [...a]; userFields(v.id, {[f]: [...a]}); drawModal(); },
  more: () => { C.lim += 120; M.render(); },
  qClear: () => { C.q = ''; M.render(); },
  fToggle: () => { C.fOpen = !C.fOpen; M.render(); },
  f: b => { const f = C.f, k = b.dataset.k, v = b.dataset.v;
    if (['prep','folder','col','smart','tag'].includes(k)) f[k] = f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v];
    else if (k === 'fav' || k === 'arch') f[k] = !f[k]; else { f[k] = f[k] === v && ['dur', 'added'].includes(k) ? 'all' : v; if (['dur', 'added'].includes(k)) C.qf = null; }
    C.lim = 120; M.render(); },
  qfX: () => { C.qf = null; M.render(); },
  qf: b => { C.qf = C.qf === b.dataset.k ? null : b.dataset.k; M.render(); },
  qfClr: b => { const k = b.dataset.k, f = C.f; if (k === 'cat') { f.smart = []; f.col = []; } else if (['folder','prep','tag'].includes(k)) f[k] = []; else f[k] = 'all'; C.qf = null; C.lim = 120; M.render(); },
  sortSet: b => { C.sort = b.dataset.k; M.render(); },
  libQ: b => { const k = b.dataset.k, a = libQuick().slice(), i = a.indexOf(k); i >= 0 ? a.splice(i, 1) : a.push(k); C.settings.libQuick = a; saveSettings({libQuick: a}); M.render(); },
  libS: b => { const k = b.dataset.k, a = libSorts().map(x => x[0]), i = a.indexOf(k); if (i >= 0) { if (a.length === 1) return M.toast('Лиши хоча б одне сортування'); a.splice(i, 1); } else a.push(k); C.settings.libSorts = a; saveSettings({libSorts: a}); M.render(); },
  fClear: () => { C.f = {prep: [], fav: false, av: 'all', ori: 'all', folder: [], dur: 'all', added: 'all', arch: false, col: [], cat: '', tag: [], smart: []}; C.qf = null; C.q = ''; C.lim = 120; M.render(); },
  viewMode: b => { C.settings.libraryView = b.dataset.k; saveSettings({libraryView: b.dataset.k}); M.render(); },
  menu: b => { C.menu = C.menu === b.dataset.id ? null : b.dataset.id; C.menuSub = null; M.render(); },
  mPlan: b => { C.menu = null; C.menuSub = null; M.render(); openPubNew(todayK(), '', b.dataset.id); },
  menuX: () => { C.menu = null; C.menuSub = null; M.render(); },
  stMove: b => { const L = prepList(), i = L.findIndex(x => x.id === b.dataset.k), j = i + +b.dataset.n; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; savePrep(L); M.render(); },
  stAdd: () => { const el = document.getElementById('cf-st-new'), n = (el && el.value || '').trim(); if (!n) return M.toast('Впиши назву статусу'); if (prepList().some(x => x.name.toLowerCase() === n.toLowerCase())) return M.toast('Такий статус уже є'); savePrep([...prepList(), {id: 'S' + M.uid(), name: n}]); M.render(); },
  stDel: async b => { const k = b.dataset.k; if (PREP_FIXED.includes(k)) return; if (C.stDel !== k) { C.stDel = k; return M.render(); } C.stDel = null;
    const used = [...C.videos.values()].filter(v => v.preparationStatus === k);
    try { for (let i = 0; i < used.length; i += 400) { const bt = M.FB.fs.batch(); used.slice(i, i + 400).forEach(v => { v.preparationStatus = 'RAW'; bt.set(userDoc().collection('cfVideos').doc(v.id), {preparationStatus: 'RAW', updatedAt: now()}, {merge: true}); }); await bt.commit(); } } catch { return M.toast('Не вдалося змінити статус у відео'); }
    await savePrep(prepList().filter(x => x.id !== k)); M.toast('Статус видалено'); M.render(); },
  menuSub: b => { C.menuSub = b.dataset.k || null; C.menu = b.dataset.id; M.render(); },
  mSt: b => { const v = C.videos.get(b.dataset.v); if (!v) return; v.preparationStatus = b.dataset.k; userFields(v.id, {preparationStatus: b.dataset.k}); C.menuSub = null; M.render(); },
  mLbl: b => { const v = C.videos.get(b.dataset.v); if (!v) return; const a = new Set(v.collectionIds || []); a.has(b.dataset.id) ? a.delete(b.dataset.id) : (a.add(b.dataset.id), useCat(b.dataset.id)); v.collectionIds = [...a]; userFields(v.id, {collectionIds: [...a]}); M.render(); },
  foldOpen: b => { C.f.folder = [b.dataset.k]; C.f.smart = []; C.tab = 'lib'; try { localStorage.setItem('kab:cf:tab', 'lib'); } catch {} C.lim = 120; M.render(); scrollTo({top: 0}); },
  open: b => { C.menu = null; if (!C.blob || C.blob.id !== b.dataset.id) freeBlob(); C.modal = {type: 'play', id: b.dataset.id}; drawModal(); M.render(); },
  details: b => { C.menu = null; C.modal = {type: 'det', id: b.dataset.id}; drawModal(); M.render(); },
  modalClose: () => { C.modal = null; drawModal(); },
  playHere: b => playHere(b.dataset.id),
  playPh: b => playPhone(b.dataset.id),
  playKab: b => { const id = b.dataset.id; requestToken('').then(() => { C.modal = {type: 'play', id}; drawModal(); }).catch(() => M.toast('Доступ не надано')); },
  playDrive: b => { C.modal = {type: 'play', id: b.dataset.id, drive: true}; drawModal(); },
  fav: b => { const v = C.videos.get(b.dataset.id); C.menu = null; if (v) { userFields(v.id, {favorite: !v.favorite}); M.toast(v.favorite ? 'Прибрано з обраного' : 'Додано в обране'); } },
  arch: b => { const v = C.videos.get(b.dataset.id); C.menu = null; if (v) { userFields(v.id, {archived: !v.archived}); M.toast(v.archived ? 'Повернуто у відеотеку' : 'Сховано в архів кабінету. На Google Drive файл лишився'); if (C.modal) { C.modal = null; drawModal(); } } },
  detSave: b => { const id = b.dataset.id, g = x => document.getElementById(x);
    userFields(id, {customTitle: g('cf-d-t').value.trim(), preparationStatus: g('cf-d-p').value, favorite: g('cf-d-f').checked, notes: g('cf-d-n').value}).then(() => M.toast('Збережено'));
    C.modal = {type: 'det', id}; }
};
document.addEventListener('pointerdown', e => {
  if (!M.isBlogCF() || !(e.target.closest && e.target.closest('#view,#cfmodal,#cfbrowse'))) return;
  const b = e.target.closest('[data-cfa]');
  if (b && ['connect','reconnect','disconnect','clientSave','clientReset'].includes(b.dataset.cfa)) return;
  // на телефоні вікно Google відкриваємо лише кнопкою: автоматичне вікно у вбудованих браузерах (Instagram, Telegram…) може «покласти» сторінку
  if (isPhone()) return;
  silentRefresh();
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-cfa]');
  if (b && ACT[b.dataset.cfa]) { e.preventDefault(); ACT[b.dataset.cfa](b); }
  else if (C.browse && e.target.id === 'cfbrowse') { C.browse = null; drawBrowse(); }
  else if (e.target.id === 'cfmodal') { C.modal = null; drawModal(); }
  else if (e.target.id === 'cfbm') { C.bm = null; drawBm(); }
  else if (e.target.id === 'cflm') { C.lm = null; drawLm(); }
  else if (e.target.id === 'cfacc') { C.acc = null; drawAcc(); }
  else if (e.target.id === 'cfpub') { C.pub = null; drawPub(); }
  if (C.menu && !(e.target.closest && e.target.closest('.cf-menu,[data-cfa=menu]'))) { C.menu = null; M.render(); }
  if (C.qf && !(e.target.closest && e.target.closest('.cf-qfw'))) { C.qf = null; M.render(); }
});
document.addEventListener('change', e => {
  const i = e.target; if (!i.dataset || !i.dataset.cfc) return;
  const k = i.dataset.cfc;
  if (k === 'browseInc' && C.browse) C.browse.inc = i.checked;
  if (k === 'inc') userDoc().collection('cfFolders').doc(i.dataset.id).set({includeSubfolders: i.checked, updatedAt: now()}, {merge: true});
  if (k === 'auto') saveSettings({autoSync: i.checked});
  if (k === 'autoMin') saveSettings({autoSyncMinutes: +i.value});
  if (k === 'hover') saveSettings({hoverPreview: i.checked});
  if (k === 'prevAuto') { saveSettings({prevAuto: i.checked}); if (i.checked) { document.querySelectorAll('[data-pvo]').forEach(p => delete p.dataset.pvo); setTimeout(prevScan, 50); } }
  if (k === 'sort') { C.sort = i.value; M.render(); }
  if (k === 'fl') { C.f[i.dataset.k] = i.value; C.lim = 120; M.render(); }
  if (k === 'lmParent' && C.lm) C.lm.parent = i.value;
  if (k === 'lmColor' && C.lm) { C.lm.color = i.value; keepLm(); drawLm(); }
  if (k === 'pubRe' && C.pub) { keepPub(); drawPub(); }
  if (k === 'pubAcc' && C.pub) { keepPub(); const P = C.pub, a = C.accs.get(P._acc), v = C.videos.get(P._video);
    if (a) { if (!P._time && a.defaultTime) P._time = a.defaultTime; if (!(P._hashtags || '').trim() && a.defaultHashtags) P._hashtags = a.defaultHashtags; if (!(P._caption || '').trim() && a.captionTemplate) P._caption = capFill(a.captionTemplate, (P._title || '').trim() || (v ? title(v) : ''), P._hashtags); }
    drawPub(); }
  if (k === 'calThumbs') { C.calThumbs = i.checked; try { localStorage.setItem('kab:cf:calth', i.checked ? '1' : ''); } catch {} if (FC) FC.refetchEvents(); M.render(); }
  if (k === 'stName') { const n = i.value.trim(); if (!n) { i.value = PREP[i.dataset.k] || ''; return; } savePrep(prepList().map(x => x.id === i.dataset.k ? {...x, name: n} : x)); }
  if (k === 'smShow') { const h = new Set(C.settings.smartHide || []); i.checked ? h.delete(i.dataset.k) : h.add(i.dataset.k); C.settings.smartHide = [...h]; saveSettings({smartHide: [...h]}); }
  if (k === 'smName') { const m = {...(C.settings.smartNames || {}), [i.dataset.k]: i.value.trim()}; C.settings.smartNames = m; saveSettings({smartNames: m}); }
  if (k === 'recentDays') { C.settings.recentDays = +i.value; saveSettings({recentDays: +i.value}); }
  if (k === 'calSel') { C.calSel = i.value; C.calLim = 150; M.render(); }
  if (k === 'calCancel') { C.calCancel = i.checked; if (FC) FC.refetchEvents(); }
  if (k === 'accColor' && C.acc) { keepAcc(); C.acc.color = i.value; drawAcc(); }
});
document.addEventListener('input', e => {
  const i = e.target;
  if (i.dataset && i.dataset.cfi === 'calQ') { C.calQ = i.value; clearTimeout(C.qT); C.qT = setTimeout(() => { const p = i.selectionStart; C.calLim = 150; M.render(); const n = document.querySelector('[data-cfi=calQ]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); return; }
  if (!i.dataset || i.dataset.cfi !== 'q') return;
  C.q = i.value; clearTimeout(C.qT);
  C.qT = setTimeout(() => { const p = i.selectionStart; C.lim = 120; M.render(); const n = document.querySelector('[data-cfi=q]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.cfe === 'qadd') { quickAdd(e.target); return; } if (e.key === 'Enter' && e.target.dataset && e.target.dataset.cfe === 'stAdd') { ACT.stAdd(); return; }
  if (e.key === 'Enter' && e.target.id === 'cf-bm-new') { ACT.bmNew({dataset: {kk: e.target.dataset.kk}}); return; }
  if (e.key !== 'Escape') return; if (C.calFull && !C.pub && !C.modal && !C.acc) { ACT.calFull(); } else if (document.getElementById('cfmodal') && C.modal) { C.modal = null; drawModal(); } else if (C.pub) { C.pub = null; drawPub(); } else if (C.acc) { C.acc = null; drawAcc(); } else if (C.lm) { C.lm = null; drawLm(); } else if (C.bm) { C.bm = null; drawBm(); } else if (C.modal) { C.modal = null; drawModal(); } else if (C.browse) { C.browse = null; drawBrowse(); } else if (C.menu) { C.menu = null; M.render(); } });
// повернення на вкладку — тихо перевірити нові відео, якщо дані застаріли
document.addEventListener('visibilitychange', () => { if (!document.hidden && M.isBlogCF()) { maybeAutoSync(); prevPump(); } });
setInterval(() => { if (M.isBlogCF()) maybeAutoSync(); }, 60000);

addEventListener('hashchange', () => { if (C.calFull) { C.calFull = false; document.body.classList.remove('cf-noscroll'); } });
setInterval(globalListen, 1000); setTimeout(globalListen, 0);
function fmtChanged() { if (FC) { const f = {hour: '2-digit', minute: '2-digit', hour12: M.h12()}; FC.setOption('slotLabelContent', a => M.fmtT(tK(a.date))); FC.setOption('eventTimeFormat', f); FC.refetchEvents(); } if (C.pub) { keepPub(); drawPub(); } if (C.acc) { keepAcc(); drawAcc(); } }
window.CF = {view, dlogText: () => { try { return JSON.parse(localStorage.getItem(DLOG) || '[]').join('\n'); } catch { return ''; } }, fmtChanged, postsOn, pubDates, setPub, openPub: id => { openPub(id); }, _state: C, _prev: () => ({q: [...prevQ], bad: [...prevBad], ready: Object.keys(prevUrl), busy: prevBusy, hov: !!hovEl, tb: thumbBusy, fb: frameBusy, auto: prevAuto()})};
if (M.isBlogCF()) M.render();
})();
