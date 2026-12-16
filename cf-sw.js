/* Content Factory: потокове відео з Google Drive.
   Обробляє ТІЛЬКИ адреси …/__cf/video/{id}; усі інші запити кабінету проходять повз без змін.
   Ключ доступу отримує від сторінки й тримає лише в памʼяті. */
let TOKEN = null;
const CHUNK = 4 * 1048576;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data && 'cfToken' in e.data) {
    TOKEN = e.data.cfToken || null;
    if (e.ports && e.ports[0]) e.ports[0].postMessage('ok');
  }
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  const m = u.pathname.match(/\/__cf\/video\/([A-Za-z0-9_-]+)$/);
  if (!m) return;
  e.respondWith(stream(m[1], +u.searchParams.get('s') || 0, e.request, e.clientId));
});

// Браузер вимикає «сплячий» service worker і памʼять із ключем зникає — тоді просимо ключ у відкритої сторінки
async function getToken(clientId) {
  if (TOKEN) return TOKEN;
  let c = clientId ? await self.clients.get(clientId) : null;
  if (!c) c = (await self.clients.matchAll({type: 'window'}))[0];
  if (!c) return null;
  return new Promise(ok => {
    const ch = new MessageChannel(), t = setTimeout(() => ok(null), 9000);
    ch.port1.onmessage = e => { clearTimeout(t); TOKEN = (e.data && e.data.cfToken) || null; ok(TOKEN); };
    c.postMessage({cfNeedToken: true}, [ch.port2]);
  });
}

async function stream(id, size, req, clientId) {
  if (!(await getToken(clientId))) return new Response('', {status: 401});
  const h = {Authorization: 'Bearer ' + TOKEN};
  const range = req.headers.get('range');
  let start = 0, end = null;
  if (range) {
    const m = /bytes=(\d+)-(\d*)/.exec(range);
    if (m) {
      start = +m[1];
      end = m[2] ? +m[2] : null;
      // відкритий діапазон «з байта N до кінця» віддаємо шматками — завантажується лише те, що дивишся
      if (end === null && size) end = Math.min(size - 1, start + CHUNK - 1);
      h.Range = `bytes=${start}-${end ?? ''}`;
    }
  }
  let r;
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&supportsAllDrives=true`;
  try { r = await fetch(url, {headers: h}); }
  catch { return new Response('', {status: 502}); }
  if (r.status === 401) {   // ключ застарів — беремо свіжий і пробуємо ще раз
    TOKEN = null;
    if (await getToken(clientId)) { h.Authorization = 'Bearer ' + TOKEN; try { r = await fetch(url, {headers: h}); } catch { return new Response('', {status: 502}); } }
  }
  if (!r.ok) return new Response('', {status: r.status});
  const hd = new Headers({'Content-Type': r.headers.get('content-type') || 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store'});
  const len = r.headers.get('content-length');
  if (len) hd.set('Content-Length', len);
  if (range) {
    const L = len ? +len : (end !== null ? end - start + 1 : 0);
    const last = L ? start + L - 1 : end;
    hd.set('Content-Range', `bytes ${start}-${last}/${size || '*'}`);
    return new Response(r.body, {status: 206, headers: hd});
  }
  return new Response(r.body, {status: 200, headers: hd});
}
